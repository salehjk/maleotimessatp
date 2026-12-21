package com.maleo.timestamp.domain.model

enum class DateFormatOption(val pattern: String, val label: String) {
    DD_MM_YYYY("dd/MM/yyyy", "DD/MM/YYYY"),
    MM_DD_YYYY("MM/dd/yyyy", "MM/DD/YYYY"),
    YYYY_MM_DD("yyyy-MM-dd", "YYYY-MM-DD"),
    DD_MMM_YYYY("dd MMM yyyy", "DD MMM YYYY")
}

enum class TimeFormatOption(val pattern24: String, val pattern12: String, val label: String) {
    HH_MM_SS("HH:mm:ss", "hh:mm:ss a", "HH:mm:ss"),
    HH_MM("HH:mm", "hh:mm a", "HH:mm")
}

enum class WatermarkPosition(val label: String) {
    TOP_LEFT("Top Left"),
    TOP_CENTER("Top Center"),
    TOP_RIGHT("Top Right"),
    BOTTOM_LEFT("Bottom Left"),
    BOTTOM_CENTER("Bottom Center"),
    BOTTOM_RIGHT("Bottom Right")
}

enum class WatermarkAlignment {
    START, CENTER, END
}

enum class GpsDisplayMode(val label: String) {
    OFF("GPS Off"),
    COORDINATES_ONLY("Coordinates Only"),
    ADDRESS_ONLY("Address Only"),
    ADDRESS_AND_COORDINATES("Address & Coordinates"),
    ALL_INFO("All Information")
}

enum class WatermarkTemplate(
    val displayName: String,
    val description: String,
    val defaultPosition: WatermarkPosition,
    val accentHex: Long,
    val backgroundColorHex: Long,
    val showBorder: Boolean,
    val showMapCard: Boolean
) {
    CLASSIC("Classic", "Clean amber-accented field timestamp", WatermarkPosition.BOTTOM_LEFT, 0xFFFFB52E, 0x88101522, false, false),
    MODERN("Modern", "Sleek translucent card with electric blue rule", WatermarkPosition.BOTTOM_LEFT, 0xFF3987FF, 0xAA101522, true, false),
    GPS_PRO("GPS Pro", "Survey-grade coordinates, altitude, and compass", WatermarkPosition.BOTTOM_LEFT, 0xFF35C98A, 0xCC101522, true, false),
    TRAVEL("Travel", "Editorial date & city header for trips", WatermarkPosition.BOTTOM_CENTER, 0xFFFFB52E, 0x77000000, false, false),
    DOCUMENT("Document", "High-contrast formal record strip", WatermarkPosition.BOTTOM_RIGHT, 0xFFFFFFFF, 0xDD101522, true, false),
    MINIMAL("Minimal", "Bare shadow typography without backdrop", WatermarkPosition.BOTTOM_RIGHT, 0xFFFFFFFF, 0x00000000, false, false),
    MAP_STAMP("Map Stamp", "Includes offline compass/coordinate locator card", WatermarkPosition.BOTTOM_LEFT, 0xFF3987FF, 0xCC101522, true, true),
    CORPORATE("Corporate", "Structured project header with custom logo slot", WatermarkPosition.TOP_LEFT, 0xFF3987FF, 0xCC1B2333, true, false),
    PROFESSIONAL("Professional", "Balanced technical proof stamp for site audits", WatermarkPosition.BOTTOM_LEFT, 0xFFFFB52E, 0xCC101522, true, false),
    CUSTOM("Custom", "Fully user-defined layout and styling", WatermarkPosition.BOTTOM_LEFT, 0xFF3987FF, 0x99101522, false, false)
}

enum class FlashSetting { AUTO, ON, OFF }
enum class CaptureMode { PHOTO, VIDEO }
enum class ThemeMode { SYSTEM, DARK, LIGHT }

data class LocationSnapshot(
    val latitude: Double? = null,
    val longitude: Double? = null,
    val altitudeMeters: Double? = null,
    val accuracyMeters: Float? = null,
    val compassBearingDeg: Float? = null,
    val locationName: String? = null,
    val addressLine: String? = null,
    val city: String? = null,
    val province: String? = null,
    val country: String? = null,
    val isAvailable: Boolean = false
) {
    fun cardinalDirection(): String? {
        val deg = compassBearingDeg ?: return null
        val dirs = arrayOf("N", "NE", "E", "SE", "S", "SW", "W", "NW")
        val index = (((deg % 360f) + 360f) % 360f / 45f + 0.5f).toInt() % 8
        return "${dirs[index]} ${deg.toInt()}°"
    }
}

data class WatermarkConfig(
    val enabled: Boolean = true,
    val template: WatermarkTemplate = WatermarkTemplate.CLASSIC,
    val dateFormat: DateFormatOption = DateFormatOption.DD_MM_YYYY,
    val timeFormat: TimeFormatOption = TimeFormatOption.HH_MM_SS,
    val use24Hour: Boolean = true,
    val showTimezone: Boolean = false,
    val showDate: Boolean = true,
    val showTime: Boolean = true,
    val gpsMode: GpsDisplayMode = GpsDisplayMode.ADDRESS_AND_COORDINATES,
    val showAltitude: Boolean = true,
    val showCompass: Boolean = true,
    val showMapStamp: Boolean = false,
    val customLocationName: String = "",
    val customText: String = "",
    val customLogoUri: String? = null,
    val showMaleoMark: Boolean = false,
    val fontFamily: String = "Roboto",
    val textSizeSp: Float = 15f,
    val textColorHex: Long = 0xFFFFFFFF,
    val opacity: Float = 0.94f,
    val backgroundEnabled: Boolean = true,
    val backgroundColorHex: Long = 0x99101522,
    val borderEnabled: Boolean = false,
    val shadowEnabled: Boolean = true,
    val position: WatermarkPosition = WatermarkPosition.BOTTOM_LEFT,
    val alignment: WatermarkAlignment = WatermarkAlignment.START,
    val paddingDp: Int = 14,
    val lineSpacingDp: Int = 4
)

data class CameraSettings(
    val flash: FlashSetting = FlashSetting.AUTO,
    val timerSeconds: Int = 0,
    val showGrid: Boolean = true,
    val jpegQuality: Int = 92,
    val resolutionPreset: String = "Auto (Max)",
    val videoQuality: String = "1080p",
    val recordAudio: Boolean = true,
    val defaultLensFacingBack: Boolean = true,
    val filePrefix: String = "MALEO",
    val themeMode: ThemeMode = ThemeMode.LIGHT,
    val languageCode: String = "id"
)

data class CapturedMedia(
    val id: Long = 0L,
    val mediaStoreUri: String,
    val originalBackupUri: String? = null,
    val displayName: String,
    val isVideo: Boolean,
    val shutterEpochMillis: Long,
    val formattedTimestamp: String,
    val latitude: Double? = null,
    val longitude: Double? = null,
    val addressSummary: String? = null,
    val width: Int = 0,
    val height: Int = 0,
    val sizeBytes: Long = 0L,
    val quickNote: String = ""
)
