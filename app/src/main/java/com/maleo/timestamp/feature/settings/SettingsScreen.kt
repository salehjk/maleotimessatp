package com.maleo.timestamp.feature.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.maleo.timestamp.core.ui.theme.MaleoBackground
import com.maleo.timestamp.core.ui.theme.MaleoPrimary
import com.maleo.timestamp.core.ui.theme.MaleoSurface
import com.maleo.timestamp.data.preferences.MaleoPreferencesRepository
import com.maleo.timestamp.domain.model.CameraSettings
import com.maleo.timestamp.domain.model.ThemeMode
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class SettingsViewModel @Inject constructor(
    private val preferences: MaleoPreferencesRepository
) : ViewModel() {
    val settings: StateFlow<CameraSettings> = preferences.cameraSettings.stateIn(
        viewModelScope, SharingStarted.WhileSubscribed(5_000), CameraSettings()
    )

    fun update(transform: (CameraSettings) -> CameraSettings) {
        viewModelScope.launch { preferences.saveCameraSettings(transform(settings.value)) }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    onBack: () -> Unit,
    viewModel: SettingsViewModel = hiltViewModel()
) {
    val settings by viewModel.settings.collectAsState()

    Scaffold(
        containerColor = MaleoBackground,
        topBar = {
            TopAppBar(
                title = { Text("Settings", color = Color.White, fontWeight = FontWeight.SemiBold) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = Color.White)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaleoSurface)
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(MaleoSurface).padding(14.dp)) {
                    Text("Camera & Storage", color = Color.White, fontWeight = FontWeight.Bold)
                    Text("JPEG Quality: ${settings.jpegQuality}%", color = Color(0xFFAAB4C5), fontSize = 13.sp, modifier = Modifier.padding(top = 8.dp))
                    Slider(
                        value = settings.jpegQuality.toFloat(),
                        onValueChange = { q -> viewModel.update { it.copy(jpegQuality = q.toInt()) } },
                        valueRange = 70f..100f
                    )
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Record Video Audio", color = Color.White, fontSize = 14.sp)
                        Switch(checked = settings.recordAudio, onCheckedChange = { v -> viewModel.update { it.copy(recordAudio = v) } })
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Camera Grid Overlay", color = Color.White, fontSize = 14.sp)
                        Switch(checked = settings.showGrid, onCheckedChange = { v -> viewModel.update { it.copy(showGrid = v) } })
                    }
                }
            }

            item {
                Column(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(MaleoSurface).padding(14.dp)) {
                    Text("Appearance", color = Color.White, fontWeight = FontWeight.Bold)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(top = 10.dp)) {
                        ThemeMode.entries.forEach { mode ->
                            Text(
                                mode.name,
                                color = Color.White,
                                fontSize = 12.sp,
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (settings.themeMode == mode) MaleoPrimary else MaleoBackground)
                                    .clickable { viewModel.update { it.copy(themeMode = mode) } }
                                    .padding(horizontal = 14.dp, vertical = 8.dp)
                            )
                        }
                    }
                }
            }

            item {
                Column(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(MaleoSurface).padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text("Privacy & About MALEO Timestamp", color = Color.White, fontWeight = FontWeight.Bold)
                    Text("Version 1.0.0 · com.maleo.timestamp", color = Color(0xFFAAB4C5), fontSize = 12.sp)
                    Text("100% Free · No Login · No Ads · Works Fully Offline.", color = Color(0xFF35C98A), fontSize = 12.sp)
                    Text(
                        "Photos, videos, and optional GPS coordinates stay strictly on your device. Timestamps are generated from the device clock for documentation convenience and are not tamper-proof forensic evidence.",
                        color = Color(0xFFAAB4C5),
                        fontSize = 12.sp
                    )
                }
            }
        }
    }
}
