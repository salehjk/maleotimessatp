package com.maleo.timestamp.core.timestamp

import com.maleo.timestamp.domain.model.GpsDisplayMode
import com.maleo.timestamp.domain.model.LocationSnapshot
import com.maleo.timestamp.domain.model.WatermarkConfig
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

object TimestampFormatter {

    fun formatShutterDate(epochMillis: Long, config: WatermarkConfig, locale: Locale = Locale.getDefault()): String {
        val sdf = SimpleDateFormat(config.dateFormat.pattern, locale)
        sdf.timeZone = TimeZone.getDefault()
        return sdf.format(Date(epochMillis))
    }

    fun formatShutterTime(epochMillis: Long, config: WatermarkConfig, locale: Locale = Locale.getDefault()): String {
        val pattern = if (config.use24Hour) config.timeFormat.pattern24 else config.timeFormat.pattern12
        val sdf = SimpleDateFormat(pattern, locale)
        val tz = TimeZone.getDefault()
        sdf.timeZone = tz
        val formatted = sdf.format(Date(epochMillis))
        return if (config.showTimezone) {
            "$formatted ${tz.getDisplayName(false, TimeZone.SHORT, locale)}"
        } else {
            formatted
        }
    }

    fun buildMediaFilename(
        epochMillis: Long,
        isVideo: Boolean,
        prefix: String = "MALEO",
        collisionIndex: Int = 0
    ): String {
        val cleanPrefix = prefix.trim().ifEmpty { "MALEO" }.replace(Regex("[^A-Za-z0-9_-]"), "")
        val sdf = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US)
        val stamp = sdf.format(Date(epochMillis))
        val suffix = if (collisionIndex > 0) "_$collisionIndex" else ""
        val ext = if (isVideo) "mp4" else "jpg"
        return "${cleanPrefix}_${stamp}${suffix}.$ext"
    }

    /**
     * Resolves the active location label: user's manual override always wins over
     * auto-detected Geocoder address when maps drift.
     */
    fun resolveEffectiveLocationLabel(
        config: WatermarkConfig,
        location: LocationSnapshot?
    ): String? {
        val manual = config.customLocationName.trim()
        if (manual.isNotEmpty()) return manual
        if (location == null || !location.isAvailable) return null
        val addressParts = listOfNotNull(
            location.locationName?.takeIf { it.isNotBlank() },
            location.addressLine?.takeIf { it.isNotBlank() },
            location.city?.takeIf { it.isNotBlank() },
            location.province?.takeIf { it.isNotBlank() },
            location.country?.takeIf { it.isNotBlank() }
        ).distinct()
        return addressParts.joinToString(", ").takeIf { it.isNotBlank() }
    }

    /**
     * Builds the exact multi-line overlay strings to render.
     * Strictly omits raw GPS coordinates unless a genuine GPS fix exists (never fabricates coordinates),
     * while allowing manual customLocationName overrides.
     */
    fun buildWatermarkLines(
        shutterEpochMillis: Long,
        config: WatermarkConfig,
        location: LocationSnapshot?,
        quickNote: String = ""
    ): List<String> {
        val lines = mutableListOf<String>()

        val datePart = if (config.showDate) formatShutterDate(shutterEpochMillis, config) else ""
        val timePart = if (config.showTime) formatShutterTime(shutterEpochMillis, config) else ""
        val primaryLine = listOf(datePart, timePart).filter { it.isNotBlank() }.joinToString("  ")
        if (primaryLine.isNotBlank()) lines.add(primaryLine)

        val hasLiveGps = location != null && location.isAvailable
        val coordText = if (hasLiveGps && location?.latitude != null && location.longitude != null) {
            String.format(Locale.US, "%.6f, %.6f", location.latitude, location.longitude)
        } else null
        val addressText = resolveEffectiveLocationLabel(config, location)

        when (config.gpsMode) {
            GpsDisplayMode.OFF -> {
                config.customLocationName.trim().takeIf { it.isNotEmpty() }?.let { lines.add(it) }
            }
            GpsDisplayMode.COORDINATES_ONLY -> coordText?.let { lines.add("GPS $it") }
            GpsDisplayMode.ADDRESS_ONLY -> addressText?.let { lines.add(it) }
            GpsDisplayMode.ADDRESS_AND_COORDINATES -> {
                addressText?.let { lines.add(it) }
                coordText?.let { lines.add("GPS $it") }
            }
            GpsDisplayMode.ALL_INFO -> {
                addressText?.let { lines.add(it) }
                if (hasLiveGps && location != null) {
                    val extras = buildList {
                        coordText?.let { add("GPS $it") }
                        if (config.showAltitude && location.altitudeMeters != null) {
                            add(String.format(Locale.US, "ALT %.0fm", location.altitudeMeters))
                        }
                        if (config.showCompass) {
                            location.cardinalDirection()?.let { add("HDG $it") }
                        }
                    }
                    if (extras.isNotEmpty()) lines.add(extras.joinToString(" · "))
                }
            }
        }

        if (config.customText.isNotBlank()) {
            lines.add(config.customText.trim())
        }
        if (quickNote.isNotBlank()) {
            lines.add(quickNote.trim())
        }
        return lines
    }
}
