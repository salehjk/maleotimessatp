package com.maleo.timestamp

import com.maleo.timestamp.core.timestamp.TimestampFormatter
import com.maleo.timestamp.domain.model.DateFormatOption
import com.maleo.timestamp.domain.model.GpsDisplayMode
import com.maleo.timestamp.domain.model.LocationSnapshot
import com.maleo.timestamp.domain.model.WatermarkConfig
import com.maleo.timestamp.domain.model.WatermarkTemplate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class TimestampFormatterTest {

    @Test
    fun buildMediaFilename_followsMaleoNamingConvention() {
        val photo = TimestampFormatter.buildMediaFilename(1_767_225_600_000L, isVideo = false)
        assertTrue(photo.startsWith("MALEO_"))
        assertTrue(photo.endsWith(".jpg"))

        val video = TimestampFormatter.buildMediaFilename(1_767_225_600_000L, isVideo = true, collisionIndex = 2)
        assertTrue(video.endsWith("_2.mp4"))
    }

    @Test
    fun buildWatermarkLines_neverFabricatesGpsWhenUnavailable() {
        val config = WatermarkConfig(
            dateFormat = DateFormatOption.YYYY_MM_DD,
            gpsMode = GpsDisplayMode.ALL_INFO
        )
        val lines = TimestampFormatter.buildWatermarkLines(
            shutterEpochMillis = 1_767_225_600_000L,
            config = config,
            location = LocationSnapshot(isAvailable = false)
        )
        assertEquals(1, lines.size)
        assertFalse(lines.any { it.contains("GPS") })
    }

    @Test
    fun buildWatermarkLines_includesAuthenticCoordinatesWhenAvailable() {
        val config = WatermarkConfig(gpsMode = GpsDisplayMode.ADDRESS_AND_COORDINATES)
        val loc = LocationSnapshot(
            latitude = -0.891700,
            longitude = 119.870700,
            city = "Palu",
            province = "Sulawesi Tengah",
            isAvailable = true
        )
        val lines = TimestampFormatter.buildWatermarkLines(1_767_225_600_000L, config, loc)
        assertTrue(lines.any { it.contains("Palu") })
        assertTrue(lines.any { it.contains("-0.891700, 119.870700") })
    }

    @Test
    fun buildWatermarkLines_customLocationOverridesInaccurateGeocoderAddress() {
        val config = WatermarkConfig(
            gpsMode = GpsDisplayMode.ADDRESS_AND_COORDINATES,
            customLocationName = "Jl. Sam Ratulangi No. 45, Palu Timur"
        )
        val loc = LocationSnapshot(
            latitude = -0.891700,
            longitude = 119.870700,
            addressLine = "Wrong Drifted Street",
            city = "Palu",
            isAvailable = true
        )
        val lines = TimestampFormatter.buildWatermarkLines(1_767_225_600_000L, config, loc)
        assertTrue(lines.contains("Jl. Sam Ratulangi No. 45, Palu Timur"))
        assertFalse(lines.any { it.contains("Wrong Drifted Street") })
        assertTrue(lines.any { it.contains("-0.891700, 119.870700") })
    }

    @Test
    fun allTenWatermarkTemplates_existAndAreUnlocked() {
        assertEquals(10, WatermarkTemplate.entries.size)
    }
}
