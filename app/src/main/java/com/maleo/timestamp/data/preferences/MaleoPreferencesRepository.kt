package com.maleo.timestamp.data.preferences

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.maleo.timestamp.domain.model.CameraSettings
import com.maleo.timestamp.domain.model.DateFormatOption
import com.maleo.timestamp.domain.model.FlashSetting
import com.maleo.timestamp.domain.model.GpsDisplayMode
import com.maleo.timestamp.domain.model.ThemeMode
import com.maleo.timestamp.domain.model.TimeFormatOption
import com.maleo.timestamp.domain.model.WatermarkAlignment
import com.maleo.timestamp.domain.model.WatermarkConfig
import com.maleo.timestamp.domain.model.WatermarkPosition
import com.maleo.timestamp.domain.model.WatermarkTemplate
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

private val Context.maleoDataStore: DataStore<Preferences> by preferencesDataStore(name = "maleo_preferences")

@Singleton
class MaleoPreferencesRepository @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private object Keys {
        val WM_ENABLED = booleanPreferencesKey("wm_enabled")
        val WM_TEMPLATE = stringPreferencesKey("wm_template")
        val WM_DATE_FMT = stringPreferencesKey("wm_date_fmt")
        val WM_TIME_FMT = stringPreferencesKey("wm_time_fmt")
        val WM_24H = booleanPreferencesKey("wm_24h")
        val WM_TZ = booleanPreferencesKey("wm_tz")
        val WM_GPS_MODE = stringPreferencesKey("wm_gps_mode")
        val WM_CUSTOM_LOCATION = stringPreferencesKey("wm_custom_location")
        val WM_CUSTOM_TEXT = stringPreferencesKey("wm_custom_text")
        val WM_CUSTOM_LOGO = stringPreferencesKey("wm_custom_logo")
        val WM_FONT = stringPreferencesKey("wm_font")
        val WM_TEXT_SIZE = floatPreferencesKey("wm_text_size")
        val WM_TEXT_COLOR = longPreferencesKey("wm_text_color")
        val WM_OPACITY = floatPreferencesKey("wm_opacity")
        val WM_BG_ENABLED = booleanPreferencesKey("wm_bg_enabled")
        val WM_BG_COLOR = longPreferencesKey("wm_bg_color")
        val WM_BORDER = booleanPreferencesKey("wm_border")
        val WM_SHADOW = booleanPreferencesKey("wm_shadow")
        val WM_POSITION = stringPreferencesKey("wm_position")
        val WM_ALIGN = stringPreferencesKey("wm_align")
        val WM_PADDING = intPreferencesKey("wm_padding")

        val CAM_FLASH = stringPreferencesKey("cam_flash")
        val CAM_TIMER = intPreferencesKey("cam_timer")
        val CAM_GRID = booleanPreferencesKey("cam_grid")
        val CAM_JPEG_QUALITY = intPreferencesKey("cam_jpeg_quality")
        val CAM_VIDEO_QUALITY = stringPreferencesKey("cam_video_quality")
        val CAM_AUDIO = booleanPreferencesKey("cam_audio")
        val CAM_BACK_DEFAULT = booleanPreferencesKey("cam_back_default")
        val CAM_PREFIX = stringPreferencesKey("cam_prefix")
        val THEME_MODE = stringPreferencesKey("theme_mode")
    }

    val watermarkConfig: Flow<WatermarkConfig> = context.maleoDataStore.data.map { p ->
        WatermarkConfig(
            enabled = p[Keys.WM_ENABLED] ?: true,
            template = runCatching { WatermarkTemplate.valueOf(p[Keys.WM_TEMPLATE] ?: "") }.getOrDefault(WatermarkTemplate.CLASSIC),
            dateFormat = runCatching { DateFormatOption.valueOf(p[Keys.WM_DATE_FMT] ?: "") }.getOrDefault(DateFormatOption.DD_MM_YYYY),
            timeFormat = runCatching { TimeFormatOption.valueOf(p[Keys.WM_TIME_FMT] ?: "") }.getOrDefault(TimeFormatOption.HH_MM_SS),
            use24Hour = p[Keys.WM_24H] ?: true,
            showTimezone = p[Keys.WM_TZ] ?: false,
            gpsMode = runCatching { GpsDisplayMode.valueOf(p[Keys.WM_GPS_MODE] ?: "") }.getOrDefault(GpsDisplayMode.ADDRESS_AND_COORDINATES),
            customLocationName = p[Keys.WM_CUSTOM_LOCATION] ?: "",
            customText = p[Keys.WM_CUSTOM_TEXT] ?: "",
            customLogoUri = p[Keys.WM_CUSTOM_LOGO],
            fontFamily = p[Keys.WM_FONT] ?: "Roboto",
            textSizeSp = p[Keys.WM_TEXT_SIZE] ?: 15f,
            textColorHex = p[Keys.WM_TEXT_COLOR] ?: 0xFFFFFFFF,
            opacity = p[Keys.WM_OPACITY] ?: 0.94f,
            backgroundEnabled = p[Keys.WM_BG_ENABLED] ?: true,
            backgroundColorHex = p[Keys.WM_BG_COLOR] ?: 0x99101522,
            borderEnabled = p[Keys.WM_BORDER] ?: false,
            shadowEnabled = p[Keys.WM_SHADOW] ?: true,
            position = runCatching { WatermarkPosition.valueOf(p[Keys.WM_POSITION] ?: "") }.getOrDefault(WatermarkPosition.BOTTOM_LEFT),
            alignment = runCatching { WatermarkAlignment.valueOf(p[Keys.WM_ALIGN] ?: "") }.getOrDefault(WatermarkAlignment.START),
            paddingDp = p[Keys.WM_PADDING] ?: 14
        )
    }

    val cameraSettings: Flow<CameraSettings> = context.maleoDataStore.data.map { p ->
        CameraSettings(
            flash = runCatching { FlashSetting.valueOf(p[Keys.CAM_FLASH] ?: "") }.getOrDefault(FlashSetting.AUTO),
            timerSeconds = p[Keys.CAM_TIMER] ?: 0,
            showGrid = p[Keys.CAM_GRID] ?: true,
            jpegQuality = p[Keys.CAM_JPEG_QUALITY] ?: 92,
            videoQuality = p[Keys.CAM_VIDEO_QUALITY] ?: "1080p",
            recordAudio = p[Keys.CAM_AUDIO] ?: true,
            defaultLensFacingBack = p[Keys.CAM_BACK_DEFAULT] ?: true,
            filePrefix = p[Keys.CAM_PREFIX] ?: "MALEO",
            themeMode = runCatching { ThemeMode.valueOf(p[Keys.THEME_MODE] ?: "") }.getOrDefault(ThemeMode.LIGHT)
        )
    }

    suspend fun saveWatermarkConfig(config: WatermarkConfig) {
        context.maleoDataStore.edit { p ->
            p[Keys.WM_ENABLED] = config.enabled
            p[Keys.WM_TEMPLATE] = config.template.name
            p[Keys.WM_DATE_FMT] = config.dateFormat.name
            p[Keys.WM_TIME_FMT] = config.timeFormat.name
            p[Keys.WM_24H] = config.use24Hour
            p[Keys.WM_TZ] = config.showTimezone
            p[Keys.WM_GPS_MODE] = config.gpsMode.name
            p[Keys.WM_CUSTOM_LOCATION] = config.customLocationName
            p[Keys.WM_CUSTOM_TEXT] = config.customText
            if (config.customLogoUri != null) p[Keys.WM_CUSTOM_LOGO] = config.customLogoUri else p.remove(Keys.WM_CUSTOM_LOGO)
            p[Keys.WM_FONT] = config.fontFamily
            p[Keys.WM_TEXT_SIZE] = config.textSizeSp
            p[Keys.WM_TEXT_COLOR] = config.textColorHex
            p[Keys.WM_OPACITY] = config.opacity
            p[Keys.WM_BG_ENABLED] = config.backgroundEnabled
            p[Keys.WM_BG_COLOR] = config.backgroundColorHex
            p[Keys.WM_BORDER] = config.borderEnabled
            p[Keys.WM_SHADOW] = config.shadowEnabled
            p[Keys.WM_POSITION] = config.position.name
            p[Keys.WM_ALIGN] = config.alignment.name
            p[Keys.WM_PADDING] = config.paddingDp
        }
    }

    suspend fun saveCameraSettings(settings: CameraSettings) {
        context.maleoDataStore.edit { p ->
            p[Keys.CAM_FLASH] = settings.flash.name
            p[Keys.CAM_TIMER] = settings.timerSeconds
            p[Keys.CAM_GRID] = settings.showGrid
            p[Keys.CAM_JPEG_QUALITY] = settings.jpegQuality
            p[Keys.CAM_VIDEO_QUALITY] = settings.videoQuality
            p[Keys.CAM_AUDIO] = settings.recordAudio
            p[Keys.CAM_BACK_DEFAULT] = settings.defaultLensFacingBack
            p[Keys.CAM_PREFIX] = settings.filePrefix
            p[Keys.THEME_MODE] = settings.themeMode.name
        }
    }
}
