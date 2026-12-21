package com.maleo.timestamp.feature.camera

import android.Manifest
import android.content.pm.PackageManager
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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoFixHigh
import androidx.compose.material.icons.rounded.Cameraswitch
import androidx.compose.material.icons.rounded.EditLocationAlt
import androidx.compose.material.icons.rounded.FlashAuto
import androidx.compose.material.icons.rounded.FlashOff
import androidx.compose.material.icons.rounded.FlashOn
import androidx.compose.material.icons.rounded.GridOn
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material.icons.rounded.Timer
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
import com.maleo.timestamp.core.ui.theme.MaleoAccent
import com.maleo.timestamp.core.ui.theme.MaleoBackground
import com.maleo.timestamp.core.ui.theme.MaleoPrimary
import com.maleo.timestamp.core.ui.theme.MaleoSurface
import com.maleo.timestamp.domain.model.CaptureMode
import com.maleo.timestamp.domain.model.FlashSetting
import com.maleo.timestamp.domain.model.WatermarkPosition
import kotlinx.coroutines.delay
import java.io.File

@Composable
fun CameraScreen(
    onOpenWatermark: () -> Unit,
    onOpenGallery: () -> Unit,
    onOpenSettings: () -> Unit,
    viewModel: CameraViewModel = hiltViewModel()
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val uiState by viewModel.uiState.collectAsState()
    val watermark by viewModel.watermarkConfig.collectAsState()
    val settings by viewModel.cameraSettings.collectAsState()
    val location by viewModel.location.collectAsState()
    val latestMedia by viewModel.latestMedia.collectAsState()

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
            Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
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
    var imageCapture by remember { mutableStateOf<ImageCapture?>(null) }
    var videoCapture by remember { mutableStateOf<VideoCapture<Recorder>?>(null) }
    var activeRecording by remember { mutableStateOf<Recording?>(null) }
    var recordingStartMillis by remember { mutableLongStateOf(0L) }
    var showLocationDialog by remember { mutableStateOf(false) }
    var draftLocationName by remember(watermark.customLocationName) { mutableStateOf(watermark.customLocationName) }
    val previewView = remember { PreviewView(context).apply { scaleType = PreviewView.ScaleType.FILL_CENTER } }

    LaunchedEffect(uiState.isBackCamera, settings.flash) {
        val provider = ProcessCameraProvider.getInstance(context).get()
        val preview = Preview.Builder().build().also { it.surfaceProvider = previewView.surfaceProvider }

        val flashMode = when (settings.flash) {
            FlashSetting.AUTO -> ImageCapture.FLASH_MODE_AUTO
            FlashSetting.ON -> ImageCapture.FLASH_MODE_ON
            FlashSetting.OFF -> ImageCapture.FLASH_MODE_OFF
        }
        val imgCap = ImageCapture.Builder()
            .setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY)
            .setFlashMode(flashMode)
            .build()

        val recorder = Recorder.Builder()
            .setQualitySelector(QualitySelector.from(Quality.FHD))
            .build()
        val vidCap = VideoCapture.withOutput(recorder)

        val selector = if (uiState.isBackCamera) CameraSelector.DEFAULT_BACK_CAMERA else CameraSelector.DEFAULT_FRONT_CAMERA

        runCatching {
            provider.unbindAll()
            camera = provider.bindToLifecycle(lifecycleOwner, selector, preview, imgCap, vidCap)
            imageCapture = imgCap
            videoCapture = vidCap
            camera?.cameraInfo?.zoomState?.value?.let { z ->
                viewModel.updateZoom(z.zoomRatio, z.maxZoomRatio)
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
            Box(
                modifier = Modifier
                    .align(boxAlign)
                    .padding(horizontal = 16.dp, vertical = 120.dp)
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

        // Top Camera Utility Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .background(MaleoBackground.copy(alpha = 0.72f))
                .padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = { viewModel.cycleFlash() }) {
                Icon(
                    imageVector = when (settings.flash) {
                        FlashSetting.AUTO -> Icons.Rounded.FlashAuto
                        FlashSetting.ON -> Icons.Rounded.FlashOn
                        FlashSetting.OFF -> Icons.Rounded.FlashOff
                    },
                    contentDescription = "Flash mode",
                    tint = if (settings.flash == FlashSetting.ON) MaleoAccent else Color.White
                )
            }
            IconButton(onClick = { viewModel.cycleTimer() }) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Rounded.Timer, contentDescription = "Timer", tint = if (settings.timerSeconds > 0) MaleoAccent else Color.White)
                    if (settings.timerSeconds > 0) {
                        Text("${settings.timerSeconds}s", color = MaleoAccent, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
            IconButton(onClick = { viewModel.toggleGrid() }) {
                Icon(Icons.Rounded.GridOn, contentDescription = "Grid", tint = if (settings.showGrid) MaleoPrimary else Color.White)
            }
            IconButton(onClick = {
                draftLocationName = watermark.customLocationName
                showLocationDialog = true
            }) {
                Icon(
                    Icons.Rounded.EditLocationAlt,
                    contentDescription = "Edit location name",
                    tint = if (watermark.customLocationName.isNotBlank()) MaleoAccent else Color.White
                )
            }
            IconButton(onClick = onOpenWatermark) {
                Icon(Icons.Rounded.AutoFixHigh, contentDescription = "Watermark editor", tint = MaleoAccent)
            }
            IconButton(onClick = onOpenSettings) {
                Icon(Icons.Rounded.Settings, contentDescription = "Settings", tint = Color.White)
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

        // Bottom Controls Dock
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
                // Last Captured Media Thumbnail
                Box(
                    modifier = Modifier
                        .size(52.dp)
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
                        Icon(Icons.Rounded.PhotoLibrary, contentDescription = "Gallery", tint = Color.White)
                    }
                }

                // Shutter / Record Button
                Box(
                    modifier = Modifier
                        .size(76.dp)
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
                            if (uiState.captureMode == CaptureMode.PHOTO) {
                                viewModel.runWithTimer { shutterTime ->
                                    val cap = imageCapture ?: return@runWithTimer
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
                                    val vidCap = videoCapture ?: return@clickable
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
                        },
                    contentAlignment = Alignment.Center
                ) {
                    if (uiState.isRecordingVideo) {
                        Icon(Icons.Rounded.Stop, contentDescription = "Stop recording", tint = Color.White, modifier = Modifier.size(30.dp))
                    }
                }

                // Pause/Resume when recording, or Switch Camera otherwise
                if (uiState.isRecordingVideo) {
                    IconButton(
                        onClick = {
                            if (uiState.isVideoPaused) activeRecording?.resume() else activeRecording?.pause()
                        },
                        modifier = Modifier.size(52.dp).clip(CircleShape).background(MaleoSurface)
                    ) {
                        Icon(
                            if (uiState.isVideoPaused) Icons.Rounded.PlayArrow else Icons.Rounded.Pause,
                            contentDescription = "Pause or resume video",
                            tint = Color.White
                        )
                    }
                } else {
                    IconButton(
                        onClick = { viewModel.toggleCameraLens() },
                        modifier = Modifier.size(52.dp).clip(CircleShape).background(MaleoSurface)
                    ) {
                        Icon(Icons.Rounded.Cameraswitch, contentDescription = "Switch camera", tint = Color.White)
                    }
                }
            }
            Spacer(modifier = Modifier.height(4.dp))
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
