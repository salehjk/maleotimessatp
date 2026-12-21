package com.maleo.timestamp.feature.camera

import android.content.Context
import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.maleo.timestamp.core.location.LocationTracker
import com.maleo.timestamp.core.media.MediaStoreRepository
import com.maleo.timestamp.core.timestamp.TimestampFormatter
import com.maleo.timestamp.core.watermark.WatermarkBitmapRenderer
import com.maleo.timestamp.data.database.CapturedMediaDao
import com.maleo.timestamp.data.database.CapturedMediaEntity
import com.maleo.timestamp.data.preferences.MaleoPreferencesRepository
import com.maleo.timestamp.domain.model.CameraSettings
import com.maleo.timestamp.domain.model.CaptureMode
import com.maleo.timestamp.domain.model.CapturedMedia
import com.maleo.timestamp.domain.model.FlashSetting
import com.maleo.timestamp.domain.model.LocationSnapshot
import com.maleo.timestamp.domain.model.WatermarkConfig
import com.maleo.timestamp.feature.video.VideoTimestampProcessor
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.io.File
import javax.inject.Inject

data class CameraUiState(
    val captureMode: CaptureMode = CaptureMode.PHOTO,
    val isBackCamera: Boolean = true,
    val zoomRatio: Float = 1f,
    val maxZoomRatio: Float = 8f,
    val countdownRemaining: Int = 0,
    val isCapturing: Boolean = false,
    val isRecordingVideo: Boolean = false,
    val isVideoPaused: Boolean = false,
    val recordingElapsedSec: Int = 0,
    val isProcessingVideo: Boolean = false,
    val statusMessage: String? = null
)

@HiltViewModel
class CameraViewModel @Inject constructor(
    @ApplicationContext private val context: Context,
    private val preferences: MaleoPreferencesRepository,
    private val locationTracker: LocationTracker,
    private val mediaStoreRepository: MediaStoreRepository,
    private val mediaDao: CapturedMediaDao,
    private val videoTimestampProcessor: VideoTimestampProcessor
) : ViewModel() {

    private val _uiState = MutableStateFlow(CameraUiState())
    val uiState: StateFlow<CameraUiState> = _uiState.asStateFlow()

    val watermarkConfig: StateFlow<WatermarkConfig> = preferences.watermarkConfig.stateIn(
        viewModelScope,
        SharingStarted.WhileSubscribed(5_000),
        WatermarkConfig()
    )

    val cameraSettings: StateFlow<CameraSettings> = preferences.cameraSettings.stateIn(
        viewModelScope,
        SharingStarted.WhileSubscribed(5_000),
        CameraSettings()
    )

    val location: StateFlow<LocationSnapshot> = locationTracker.location

    val latestMedia: StateFlow<CapturedMedia?> = mediaDao.observeAll()
        .map { list -> list.firstOrNull()?.toDomain() }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)

    fun startLocationIfPermitted() = locationTracker.startTracking()
    fun stopLocation() = locationTracker.stopTracking()

    fun setCaptureMode(mode: CaptureMode) {
        if (!_uiState.value.isRecordingVideo) {
            _uiState.value = _uiState.value.copy(captureMode = mode)
        }
    }

    fun toggleCameraLens() {
        _uiState.value = _uiState.value.copy(isBackCamera = !_uiState.value.isBackCamera, zoomRatio = 1f)
    }

    fun updateZoom(ratio: Float, maxRatio: Float = _uiState.value.maxZoomRatio) {
        _uiState.value = _uiState.value.copy(
            zoomRatio = ratio.coerceIn(1f, maxRatio.coerceAtLeast(1f)),
            maxZoomRatio = maxRatio.coerceAtLeast(1f)
        )
    }

    fun cycleFlash() {
        val current = cameraSettings.value
        val next = when (current.flash) {
            FlashSetting.AUTO -> FlashSetting.ON
            FlashSetting.ON -> FlashSetting.OFF
            FlashSetting.OFF -> FlashSetting.AUTO
        }
        viewModelScope.launch { preferences.saveCameraSettings(current.copy(flash = next)) }
    }

    fun cycleTimer() {
        val current = cameraSettings.value
        val next = when (current.timerSeconds) {
            0 -> 3
            3 -> 5
            5 -> 10
            else -> 0
        }
        viewModelScope.launch { preferences.saveCameraSettings(current.copy(timerSeconds = next)) }
    }

    fun toggleGrid() {
        val current = cameraSettings.value
        viewModelScope.launch { preferences.saveCameraSettings(current.copy(showGrid = !current.showGrid)) }
    }

    fun updateCustomLocationName(locationName: String) {
        val current = watermarkConfig.value
        viewModelScope.launch { preferences.saveWatermarkConfig(current.copy(customLocationName = locationName)) }
    }

    fun runWithTimer(onTrigger: (Long) -> Unit) {
        val seconds = cameraSettings.value.timerSeconds
        if (seconds <= 0) {
            onTrigger(System.currentTimeMillis())
            return
        }
        viewModelScope.launch {
            for (sec in seconds downTo 1) {
                _uiState.value = _uiState.value.copy(countdownRemaining = sec)
                delay(1_000L)
            }
            _uiState.value = _uiState.value.copy(countdownRemaining = 0)
            onTrigger(System.currentTimeMillis())
        }
    }

    fun processCapturedPhoto(tempFile: File, shutterEpochMillis: Long) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isCapturing = true, statusMessage = null)
            try {
                val cfg = watermarkConfig.value
                val settings = cameraSettings.value
                val loc = location.value.takeIf { it.isAvailable }

                val decoded = WatermarkBitmapRenderer.decodeWithCorrectOrientation { tempFile.inputStream() }
                    ?: error("Failed to decode captured photo")

                val stamped = WatermarkBitmapRenderer.renderStampedBitmap(
                    context = context,
                    source = decoded,
                    shutterEpochMillis = shutterEpochMillis,
                    config = cfg,
                    location = loc
                )

                val filename = TimestampFormatter.buildMediaFilename(
                    epochMillis = shutterEpochMillis,
                    isVideo = false,
                    prefix = settings.filePrefix
                )

                val saveResult = mediaStoreRepository.saveBitmapToGallery(
                    bitmap = stamped,
                    filename = filename,
                    jpegQuality = settings.jpegQuality,
                    location = loc
                )

                saveResult.onSuccess { (uri, sizeBytes) ->
                    val formatted = "${TimestampFormatter.formatShutterDate(shutterEpochMillis, cfg)} ${TimestampFormatter.formatShutterTime(shutterEpochMillis, cfg)}"
                    mediaDao.insert(
                        CapturedMediaEntity(
                            mediaStoreUri = uri.toString(),
                            originalBackupUri = Uri.fromFile(tempFile).toString(),
                            displayName = filename,
                            isVideo = false,
                            shutterEpochMillis = shutterEpochMillis,
                            formattedTimestamp = formatted,
                            latitude = loc?.latitude,
                            longitude = loc?.longitude,
                            addressSummary = TimestampFormatter.resolveEffectiveLocationLabel(cfg, loc),
                            width = stamped.width,
                            height = stamped.height,
                            sizeBytes = sizeBytes
                        )
                    )
                    _uiState.value = _uiState.value.copy(statusMessage = "Saved $filename")
                }.onFailure { err ->
                    _uiState.value = _uiState.value.copy(statusMessage = err.message ?: "Save failed")
                }

                if (stamped != decoded) stamped.recycle()
                decoded.recycle()
            } catch (e: Exception) {
                _uiState.value = _uiState.value.copy(statusMessage = e.message ?: "Capture error")
            } finally {
                _uiState.value = _uiState.value.copy(isCapturing = false)
            }
        }
    }

    fun finalizeRecordedVideo(rawFile: File, recordingStartEpochMillis: Long) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(
                isRecordingVideo = false,
                isVideoPaused = false,
                isProcessingVideo = true,
                statusMessage = "Embedding timestamp into video..."
            )
            val cfg = watermarkConfig.value
            val settings = cameraSettings.value
            val loc = location.value.takeIf { it.isAvailable }
            val outFile = File(context.cacheDir, "stamped_${System.currentTimeMillis()}.mp4")
            val filename = TimestampFormatter.buildMediaFilename(recordingStartEpochMillis, isVideo = true, prefix = settings.filePrefix)

            val transformResult = videoTimestampProcessor.burnTimestampIntoVideo(
                rawVideoFile = rawFile,
                outputVideoFile = outFile,
                recordingStartEpochMillis = recordingStartEpochMillis,
                config = cfg,
                location = loc
            )

            // Fallback safety: if video transform fails, keep raw recording intact and save it
            val fileToSave = transformResult.getOrElse { rawFile }
            mediaStoreRepository.saveVideoFileToGallery(fileToSave, filename).onSuccess { (uri, bytes) ->
                val formatted = "${TimestampFormatter.formatShutterDate(recordingStartEpochMillis, cfg)} ${TimestampFormatter.formatShutterTime(recordingStartEpochMillis, cfg)}"
                mediaDao.insert(
                    CapturedMediaEntity(
                        mediaStoreUri = uri.toString(),
                        displayName = filename,
                        isVideo = true,
                        shutterEpochMillis = recordingStartEpochMillis,
                        formattedTimestamp = formatted,
                        latitude = loc?.latitude,
                        longitude = loc?.longitude,
                        addressSummary = TimestampFormatter.resolveEffectiveLocationLabel(cfg, loc),
                        sizeBytes = bytes
                    )
                )
                _uiState.value = _uiState.value.copy(
                    statusMessage = if (transformResult.isSuccess) "Saved timestamped $filename" else "Saved original $filename (fallback)"
                )
            }

            if (outFile.exists() && outFile != rawFile) outFile.delete()
            _uiState.value = _uiState.value.copy(isProcessingVideo = false, recordingElapsedSec = 0)
        }
    }

    fun setRecordingState(recording: Boolean, paused: Boolean = false) {
        _uiState.value = _uiState.value.copy(isRecordingVideo = recording, isVideoPaused = paused)
    }

    fun tickRecordingSecond() {
        if (_uiState.value.isRecordingVideo && !_uiState.value.isVideoPaused) {
            _uiState.value = _uiState.value.copy(recordingElapsedSec = _uiState.value.recordingElapsedSec + 1)
        }
    }

    fun clearStatus() {
        _uiState.value = _uiState.value.copy(statusMessage = null)
    }
}
