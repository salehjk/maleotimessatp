package com.maleo.timestamp.feature.camera

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.content.pm.ActivityInfo
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.view.OrientationEventListener
import android.view.Surface
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.Camera
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.video.FileOutputOptions
import androidx.camera.video.Quality
import androidx.camera.video.QualitySelector
import androidx.camera.video.Recorder
import androidx.camera.video.Recording
import androidx.camera.video.VideoCapture
import androidx.camera.video.VideoRecordEvent
import androidx.camera.view.PreviewView
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.displayCutoutPadding
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.LocalLifecycleOwner
import coil.compose.AsyncImage
import com.maleo.timestamp.core.timestamp.TimestampFormatter
import com.maleo.timestamp.core.ui.icons.MaleoIcons
import com.maleo.timestamp.core.ui.theme.MaleoAccent
import com.maleo.timestamp.core.ui.theme.MaleoBackground
import com.maleo.timestamp.core.ui.theme.MaleoPrimary
import com.maleo.timestamp.core.ui.theme.MaleoSurface
import com.maleo.timestamp.domain.model.CaptureMode
import com.maleo.timestamp.domain.model.FlashSetting
import com.maleo.timestamp.domain.model.WatermarkPosition
import kotlinx.coroutines.delay
import java.io.File

private enum class CameraOrientationMode(val shortLabel: String) {
    AUTO("AUTO"),
    LANDSCAPE("LAND"),
    PORTRAIT("PORT")
}

private tailrec fun Context.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}

@Composable
fun CameraScreen(
    onOpenWatermark: () -> Unit,
    onOpenGallery: () -> Unit,
    onOpenSettings: () -> Unit,
    viewModel: CameraViewModel = hiltViewModel()
) {
    val context = LocalContext.current
    val activity = remember(context) { context.findActivity() }
    val configuration = LocalConfiguration.current
    val isLandscape = configuration.orientation == Configuration.ORIENTATION_LANDSCAPE
    val lifecycleOwner = LocalLifecycleOwner.current

    val uiState by viewModel.uiState.collectAsState()
    val watermark by viewModel.watermarkConfig.collectAsState()
    val settings by viewModel.cameraSettings.collectAsState()
    val location by viewModel.location.collectAsState()
    val latestMedia by viewModel.latestMedia.collectAsState()

    // Default to FULL_SENSOR on the camera screen so tilting sideways rotates to landscape
    // even when Android system Auto-Rotate is turned off; users can also tap to lock LAND / PORT.
    var orientationMode by remember { mutableStateOf(CameraOrientationMode.AUTO) }

    DisposableEffect(activity, orientationMode) {
        activity?.requestedOrientation = when (orientationMode) {
            CameraOrientationMode.AUTO -> ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR
            CameraOrientationMode.LANDSCAPE -> ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
            CameraOrientationMode.PORTRAIT -> ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        }
        onDispose {
            activity?.requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_FULL_USER
        }
    }

    var hasCameraPermission by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
        )
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { results ->
        hasCameraPermission = results[Manifest.permission.CAMERA] == true ||
            ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
        viewModel.startLocationIfPermitted()
    }

    LaunchedEffect(Unit) {
        val toRequest = buildList {
            if (!hasCameraPermission) add(Manifest.permission.CAMERA)
            add(Manifest.permission.ACCESS_FINE_LOCATION)
            add(Manifest.permission.ACCESS_COARSE_LOCATION)
        }.toTypedArray()
        if (toRequest.isNotEmpty()) permissionLauncher.launch(toRequest)
        viewModel.startLocationIfPermitted()
    }

    DisposableEffect(Unit) {
        onDispose { viewModel.stopLocation() }
    }

    // Real-time ticking clock for live viewfinder preview
    var liveEpochMillis by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) {
        while (true) {
            liveEpochMillis = System.currentTimeMillis()
            if (uiState.isRecordingVideo) viewModel.tickRecordingSecond()
            delay(1_000L)
        }
    }

    if (!hasCameraPermission) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(MaleoBackground)
                .padding(24.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Text("MALEO Timestamp", style = MaterialTheme.typography.headlineSmall, color = Color.White, fontWeight = FontWeight.Bold)
                Text(
                    "Camera permission is required to capture photos and videos with embedded timestamps. Location & audio remain optional.",
                    color = Color(0xFFAAB4C5)
                )
                Button(
                    onClick = { permissionLauncher.launch(arrayOf(Manifest.permission.CAMERA, Manifest.permission.ACCESS_FINE_LOCATION)) },
                    colors = ButtonDefaults.buttonColors(containerColor = MaleoPrimary)
                ) {
                    Text("Enable Camera")
                }
            }
        }
        return
    }

    var camera by remember { mutableStateOf<Camera?>(null) }
    var previewUseCase by remember { mutableStateOf<Preview?>(null) }
    var imageCapture by remember { mutableStateOf<ImageCapture?>(null) }
    var videoCapture by remember { mutableStateOf<VideoCapture<Recorder>?>(null) }
    var activeRecording by remember { mutableStateOf<Recording?>(null) }
    var recordingStartMillis by remember { mutableLongStateOf(0L) }
    var showLocationDialog by remember { mutableStateOf(false) }
    var draftLocationName by remember(watermark.customLocationName) { mutableStateOf(watermark.customLocationName) }
    val previewView = remember { PreviewView(context).apply { scaleType = PreviewView.ScaleType.FILL_CENTER } }

    // Continuously track physical device rotation so captured photos & videos always match landscape/portrait upright
    DisposableEffect(context, imageCapture, videoCapture, previewUseCase) {
        val listener = object : OrientationEventListener(context) {
            override fun onOrientationChanged(orientation: Int) {
                if (orientation == ORIENTATION_UNKNOWN) return
                val targetRotation = when (orientation) {
                    in 45..134 -> Surface.ROTATION_270
                    in 135..224 -> Surface.ROTATION_180
                    in 225..314 -> Surface.ROTATION_90
                    else -> Surface.ROTATION_0
                }
                imageCapture?.targetRotation = targetRotation
                videoCapture?.targetRotation = targetRotation
                previewUseCase?.targetRotation = targetRotation
            }
        }
        if (listener.canDetectOrientation()) listener.enable()
        onDispose { listener.disable() }
    }

    // Sync CameraX targetRotation immediately when screen orientation flips
    LaunchedEffect(isLandscape, imageCapture, videoCapture, previewUseCase) {
        val displayRotation = previewView.display?.rotation
            ?: if (isLandscape) Surface.ROTATION_90 else Surface.ROTATION_0
        imageCapture?.targetRotation = displayRotation
        videoCapture?.targetRotation = displayRotation
        previewUseCase?.targetRotation = displayRotation
    }

    LaunchedEffect(uiState.isBackCamera, settings.flash) {
        val provider = ProcessCameraProvider.getInstance(context).get()
        val initialRotation = previewView.display?.rotation
            ?: if (isLandscape) Surface.ROTATION_90 else Surface.ROTATION_0

        val preview = Preview.Builder()
            .setTargetRotation(initialRotation)
            .build()
            .also { it.surfaceProvider = previewView.surfaceProvider }

        val flashMode = when (settings.flash) {
            FlashSetting.AUTO -> ImageCapture.FLASH_MODE_AUTO
            FlashSetting.ON -> ImageCapture.FLASH_MODE_ON
            FlashSetting.OFF -> ImageCapture.FLASH_MODE_OFF
        }
        val imgCap = ImageCapture.Builder()
            .setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY)
            .setFlashMode(flashMode)
            .setTargetRotation(initialRotation)
            .build()

        val recorder = Recorder.Builder()
            .setQualitySelector(QualitySelector.from(Quality.FHD))
            .build()
        val vidCap = VideoCapture.withOutput(recorder).apply {
            targetRotation = initialRotation
        }

        val selector = if (uiState.isBackCamera) CameraSelector.DEFAULT_BACK_CAMERA else CameraSelector.DEFAULT_FRONT_CAMERA

        runCatching {
            provider.unbindAll()
            camera = provider.bindToLifecycle(lifecycleOwner, selector, preview, imgCap, vidCap)
            previewUseCase = preview
            imageCapture = imgCap
            videoCapture = vidCap
            camera?.cameraInfo?.zoomState?.value?.let { z ->
                viewModel.updateZoom(z.zoomRatio, z.maxZoomRatio)
            }
        }
    }

    val cycleOrientationMode: () -> Unit = {
        orientationMode = when (orientationMode) {
            CameraOrientationMode.AUTO -> CameraOrientationMode.LANDSCAPE
            CameraOrientationMode.LANDSCAPE -> CameraOrientationMode.PORTRAIT
            CameraOrientationMode.PORTRAIT -> CameraOrientationMode.AUTO
        }
    }

    val triggerShutter: () -> Unit = {
        if (uiState.captureMode == CaptureMode.PHOTO) {
            viewModel.runWithTimer { shutterTime ->
                val cap = imageCapture ?: return@runWithTimer
                previewView.display?.rotation?.let { cap.targetRotation = it }
                val tmp = File(context.cacheDir, "raw_$shutterTime.jpg")
                val outOpts = ImageCapture.OutputFileOptions.Builder(tmp).build()
                cap.takePicture(
                    outOpts,
                    ContextCompat.getMainExecutor(context),
                    object : ImageCapture.OnImageSavedCallback {
                        override fun onImageSaved(output: ImageCapture.OutputFileResults) {
                            viewModel.processCapturedPhoto(tmp, shutterTime)
                        }
                        override fun onError(exception: ImageCaptureException) = Unit
                    }
                )
            }
        } else {
            if (uiState.isRecordingVideo) {
                activeRecording?.stop()
                activeRecording = null
            } else {
                val vidCap = videoCapture
                if (vidCap != null) {
                    previewView.display?.rotation?.let { vidCap.targetRotation = it }
                    val rawFile = File(context.cacheDir, "raw_vid_${System.currentTimeMillis()}.mp4")
                    recordingStartMillis = System.currentTimeMillis()
                    val outputOpts = FileOutputOptions.Builder(rawFile).build()
                    var pending = vidCap.output.prepareRecording(context, outputOpts)
                    val hasAudio = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
                    if (settings.recordAudio && hasAudio) {
                        pending = pending.withAudioEnabled()
                    }
                    activeRecording = pending.start(ContextCompat.getMainExecutor(context)) { event ->
                        when (event) {
                            is VideoRecordEvent.Start -> viewModel.setRecordingState(true, false)
                            is VideoRecordEvent.Pause -> viewModel.setRecordingState(true, true)
                            is VideoRecordEvent.Resume -> viewModel.setRecordingState(true, false)
                            is VideoRecordEvent.Finalize -> viewModel.finalizeRecordedVideo(rawFile, recordingStartMillis)
                        }
                    }
                }
            }
        }
    }

    val utilityControls: @Composable () -> Unit = {
        IconButton(onClick = { viewModel.cycleFlash() }) {
            Icon(
                imageVector = when (settings.flash) {
                    FlashSetting.AUTO -> MaleoIcons.FlashAuto
                    FlashSetting.ON -> MaleoIcons.FlashOn
                    FlashSetting.OFF -> MaleoIcons.FlashOff
                },
                contentDescription = "Flash mode",
                tint = if (settings.flash == FlashSetting.ON) MaleoAccent else Color.White
            )
        }
        IconButton(onClick = { viewModel.cycleTimer() }) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(MaleoIcons.Timer, contentDescription = "Timer", tint = if (settings.timerSeconds > 0) MaleoAccent else Color.White)
                if (settings.timerSeconds > 0) {
                    Text("${settings.timerSeconds}s", color = MaleoAccent, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
        IconButton(onClick = { viewModel.toggleGrid() }) {
            Icon(MaleoIcons.GridOn, contentDescription = "Grid", tint = if (settings.showGrid) MaleoPrimary else Color.White)
        }
        IconButton(onClick = cycleOrientationMode) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(
                    MaleoIcons.ScreenRotation,
                    contentDescription = "Rotate orientation",
                    tint = if (orientationMode != CameraOrientationMode.AUTO) MaleoAccent else Color.White,
                    modifier = Modifier.size(20.dp)
                )
                Text(
                    orientationMode.shortLabel,
                    color = if (orientationMode != CameraOrientationMode.AUTO) MaleoAccent else Color.White.copy(alpha = 0.85f),
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }
        IconButton(onClick = {
            draftLocationName = watermark.customLocationName
            showLocationDialog = true
        }) {
            Icon(
                MaleoIcons.EditLocation,
                contentDescription = "Edit location name",
                tint = if (watermark.customLocationName.isNotBlank()) MaleoAccent else Color.White
            )
        }
        IconButton(onClick = onOpenWatermark) {
            Icon(MaleoIcons.WatermarkSpark, contentDescription = "Watermark editor", tint = MaleoAccent)
        }
        IconButton(onClick = onOpenSettings) {
            Icon(MaleoIcons.Settings, contentDescription = "Settings", tint = Color.White)
        }
    }

    val galleryThumbButton: @Composable () -> Unit = {
        Box(
            modifier = Modifier
                .size(if (isLandscape) 46.dp else 52.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(MaleoSurface)
                .clickable { onOpenGallery() },
            contentAlignment = Alignment.Center
        ) {
            if (latestMedia != null) {
                AsyncImage(
                    model = latestMedia?.mediaStoreUri,
                    contentDescription = "Open gallery",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
            } else {
                Icon(MaleoIcons.PhotoLibrary, contentDescription = "Gallery", tint = Color.White)
            }
        }
    }

    val shutterButton: @Composable () -> Unit = {
        Box(
            modifier = Modifier
                .size(if (isLandscape) 68.dp else 76.dp)
                .clip(CircleShape)
                .border(4.dp, Color.White, CircleShape)
                .padding(6.dp)
                .clip(CircleShape)
                .background(
                    when {
                        uiState.isRecordingVideo -> Color(0xFFEF4444)
                        uiState.captureMode == CaptureMode.VIDEO -> Color(0xFFDC2626)
                        else -> Color.White
                    }
                )
                .clickable(enabled = !uiState.isCapturing && !uiState.isProcessingVideo) {
                    triggerShutter()
                },
            contentAlignment = Alignment.Center
        ) {
            if (uiState.isRecordingVideo) {
                Icon(MaleoIcons.Stop, contentDescription = "Stop recording", tint = Color.White, modifier = Modifier.size(28.dp))
            }
        }
    }

    val secondaryActionButton: @Composable () -> Unit = {
        if (uiState.isRecordingVideo) {
            IconButton(
                onClick = {
                    if (uiState.isVideoPaused) activeRecording?.resume() else activeRecording?.pause()
                },
                modifier = Modifier.size(if (isLandscape) 46.dp else 52.dp).clip(CircleShape).background(MaleoSurface)
            ) {
                Icon(
                    if (uiState.isVideoPaused) MaleoIcons.PlayArrow else MaleoIcons.Pause,
                    contentDescription = "Pause or resume video",
                    tint = Color.White
                )
            }
        } else {
            IconButton(
                onClick = { viewModel.toggleCameraLens() },
                modifier = Modifier.size(if (isLandscape) 46.dp else 52.dp).clip(CircleShape).background(MaleoSurface)
            ) {
                Icon(MaleoIcons.CameraSwitch, contentDescription = "Switch camera", tint = Color.White)
            }
        }
    }

    Box(modifier = Modifier.fillMaxSize().background(Color.Black)) {
        AndroidView(factory = { previewView }, modifier = Modifier.fillMaxSize())

        // Optional 3x3 Rule-of-Thirds Grid
        if (settings.showGrid) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val stroke = 1.dp.toPx()
                val lineColor = Color.White.copy(alpha = 0.25f)
                drawLine(lineColor, Offset(size.width / 3f, 0f), Offset(size.width / 3f, size.height), stroke)
                drawLine(lineColor, Offset(size.width * 2f / 3f, 0f), Offset(size.width * 2f / 3f, size.height), stroke)
                drawLine(lineColor, Offset(0f, size.height / 3f), Offset(size.width, size.height / 3f), stroke)
                drawLine(lineColor, Offset(0f, size.height * 2f / 3f), Offset(size.width, size.height * 2f / 3f), stroke)
            }
        }

        // Live Real-Time Watermark & Timestamp Preview Overlay
        if (watermark.enabled) {
            val lines = remember(liveEpochMillis, watermark, location) {
                TimestampFormatter.buildWatermarkLines(liveEpochMillis, watermark, location)
            }
            val boxAlign = when (watermark.position) {
                WatermarkPosition.TOP_LEFT -> Alignment.TopStart
                WatermarkPosition.TOP_CENTER -> Alignment.TopCenter
                WatermarkPosition.TOP_RIGHT -> Alignment.TopEnd
                WatermarkPosition.BOTTOM_LEFT -> Alignment.BottomStart
                WatermarkPosition.BOTTOM_CENTER -> Alignment.BottomCenter
                WatermarkPosition.BOTTOM_RIGHT -> Alignment.BottomEnd
            }
            val overlayPadding = if (isLandscape) {
                Modifier.padding(start = 82.dp, end = 148.dp, top = 16.dp, bottom = 16.dp)
            } else {
                Modifier.padding(horizontal = 16.dp, vertical = 120.dp)
            }
            Box(
                modifier = Modifier
                    .align(boxAlign)
                    .then(overlayPadding)
                    .clip(RoundedCornerShape(12.dp))
                    .background(if (watermark.backgroundEnabled) Color(watermark.backgroundColorHex) else Color.Transparent)
                    .then(
                        if (watermark.borderEnabled) {
                            Modifier.border(1.dp, Color(watermark.template.accentHex), RoundedCornerShape(12.dp))
                        } else Modifier
                    )
                    .padding(watermark.paddingDp.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    lines.forEachIndexed { idx, line ->
                        Text(
                            text = line,
                            color = Color(watermark.textColorHex).copy(alpha = watermark.opacity),
                            fontSize = if (idx == 0) watermark.textSizeSp.sp else (watermark.textSizeSp * 0.8f).sp,
                            fontWeight = if (idx == 0) FontWeight.Bold else FontWeight.Normal
                        )
                    }
                }
            }
        }

        // Countdown Overlay
        if (uiState.countdownRemaining > 0) {
            Box(modifier = Modifier.align(Alignment.Center)) {
                Text(
                    text = "${uiState.countdownRemaining}",
                    fontSize = 84.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaleoAccent
                )
            }
        }

        if (isLandscape) {
            // LANDSCAPE LAYOUT: Left Vertical Utility Rail + Right Vertical Capture Dock
            uiState.statusMessage?.let { msg ->
                Text(
                    text = msg,
                    color = Color(0xFF35C98A),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .statusBarsPadding()
                        .padding(top = 10.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(MaleoBackground.copy(alpha = 0.82f))
                        .padding(horizontal = 12.dp, vertical = 5.dp)
                )
            }

            Column(
                modifier = Modifier
                    .align(Alignment.CenterStart)
                    .fillMaxHeight()
                    .background(MaleoBackground.copy(alpha = 0.76f))
                    .displayCutoutPadding()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 6.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.SpaceEvenly,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                utilityControls()
            }

            Row(
                modifier = Modifier
                    .align(Alignment.CenterEnd)
                    .fillMaxHeight()
                    .background(MaleoBackground.copy(alpha = 0.86f))
                    .navigationBarsPadding()
                    .padding(horizontal = 10.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Compact Mode & Zoom Column
                Column(
                    modifier = Modifier.fillMaxHeight(),
                    verticalArrangement = Arrangement.SpaceEvenly,
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        CaptureMode.entries.forEach { mode ->
                            val selected = uiState.captureMode == mode
                            Text(
                                text = mode.name,
                                color = if (selected) MaleoAccent else Color(0xFFAAB4C5),
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                fontSize = 11.sp,
                                modifier = Modifier.clickable { viewModel.setCaptureMode(mode) }
                            )
                        }
                    }

                    Column(
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        listOf(1f, 2f, 4f).forEach { z ->
                            val clamped = z.coerceAtMost(uiState.maxZoomRatio)
                            val active = kotlin.math.abs(uiState.zoomRatio - clamped) < 0.25f
                            Text(
                                text = "${z.toInt()}x",
                                color = if (active) MaleoBackground else Color.White,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (active) MaleoAccent else MaleoSurface)
                                    .clickable {
                                        camera?.cameraControl?.setZoomRatio(clamped)
                                        viewModel.updateZoom(clamped)
                                    }
                                    .padding(horizontal = 9.dp, vertical = 4.dp)
                            )
                        }
                    }
                }

                // Vertical Shutter Column
                Column(
                    modifier = Modifier.fillMaxHeight(),
                    verticalArrangement = Arrangement.SpaceEvenly,
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    secondaryActionButton()
                    shutterButton()
                    galleryThumbButton()
                }
            }
        } else {
            // PORTRAIT LAYOUT: Top Utility Bar + Bottom Controls Dock
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .background(MaleoBackground.copy(alpha = 0.72f))
                    .padding(horizontal = 6.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                utilityControls()
            }

            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .background(MaleoBackground.copy(alpha = 0.88f))
                    .navigationBarsPadding()
                    .padding(vertical = 14.dp, horizontal = 20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                uiState.statusMessage?.let { msg ->
                    Text(msg, color = Color(0xFF35C98A), fontSize = 12.sp, modifier = Modifier.padding(bottom = 8.dp))
                }

                // Zoom Preset Strip
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.padding(bottom = 10.dp)) {
                    listOf(1f, 2f, 4f).forEach { z ->
                        val clamped = z.coerceAtMost(uiState.maxZoomRatio)
                        val active = kotlin.math.abs(uiState.zoomRatio - clamped) < 0.25f
                        Text(
                            text = "${z.toInt()}x",
                            color = if (active) MaleoBackground else Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (active) MaleoAccent else MaleoSurface)
                                .clickable {
                                    camera?.cameraControl?.setZoomRatio(clamped)
                                    viewModel.updateZoom(clamped)
                                }
                                .padding(horizontal = 12.dp, vertical = 5.dp)
                        )
                    }
                }

                // Mode Toggle (Photo / Video)
                Row(horizontalArrangement = Arrangement.spacedBy(24.dp), modifier = Modifier.padding(bottom = 14.dp)) {
                    CaptureMode.entries.forEach { mode ->
                        val selected = uiState.captureMode == mode
                        Text(
                            text = mode.name,
                            color = if (selected) MaleoAccent else Color(0xFFAAB4C5),
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                            fontSize = 13.sp,
                            modifier = Modifier.clickable { viewModel.setCaptureMode(mode) }
                        )
                    }
                }

                // Primary Shutter Row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    galleryThumbButton()
                    shutterButton()
                    secondaryActionButton()
                }
                Spacer(modifier = Modifier.height(4.dp))
            }
        }

        if (showLocationDialog) {
            AlertDialog(
                onDismissRequest = { showLocationDialog = false },
                title = { Text("Edit Location Name") },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            "Enter an exact street, project, or site name to override inaccurate GPS/Maps geocoding. Leave blank to use automatic GPS address.",
                            fontSize = 12.sp
                        )
                        OutlinedTextField(
                            value = draftLocationName,
                            onValueChange = { draftLocationName = it },
                            label = { Text("Location Name") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                },
                confirmButton = {
                    TextButton(onClick = {
                        viewModel.updateCustomLocationName(draftLocationName.trim())
                        showLocationDialog = false
                    }) {
                        Text("Save")
                    }
                },
                dismissButton = {
                    Row {
                        if (watermark.customLocationName.isNotBlank()) {
                            TextButton(onClick = {
                                draftLocationName = ""
                                viewModel.updateCustomLocationName("")
                                showLocationDialog = false
                            }) {
                                Text("Reset Auto")
                            }
                        }
                        TextButton(onClick = { showLocationDialog = false }) {
                            Text("Cancel")
                        }
                    }
                }
            )
        }
    }
}
