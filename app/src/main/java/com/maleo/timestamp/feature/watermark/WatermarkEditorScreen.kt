package com.maleo.timestamp.feature.watermark

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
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
import com.maleo.timestamp.core.timestamp.TimestampFormatter
import com.maleo.timestamp.core.ui.theme.MaleoAccent
import com.maleo.timestamp.core.ui.theme.MaleoPrimary
import com.maleo.timestamp.data.preferences.MaleoPreferencesRepository
import com.maleo.timestamp.domain.model.DateFormatOption
import com.maleo.timestamp.domain.model.GpsDisplayMode
import com.maleo.timestamp.domain.model.WatermarkConfig
import com.maleo.timestamp.domain.model.WatermarkPosition
import com.maleo.timestamp.domain.model.WatermarkTemplate
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class WatermarkEditorViewModel @Inject constructor(
    private val preferences: MaleoPreferencesRepository
) : ViewModel() {
    val config: StateFlow<WatermarkConfig> = preferences.watermarkConfig.stateIn(
        viewModelScope, SharingStarted.WhileSubscribed(5_000), WatermarkConfig()
    )

    fun update(transform: (WatermarkConfig) -> WatermarkConfig) {
        viewModelScope.launch { preferences.saveWatermarkConfig(transform(config.value)) }
    }

    fun applyTemplate(template: WatermarkTemplate) {
        update { current ->
            current.copy(
                template = template,
                position = template.defaultPosition,
                backgroundEnabled = (template.backgroundColorHex ushr 24) > 0,
                backgroundColorHex = template.backgroundColorHex,
                borderEnabled = template.showBorder,
                showMapStamp = template.showMapCard
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WatermarkEditorScreen(
    onBack: () -> Unit,
    viewModel: WatermarkEditorViewModel = hiltViewModel()
) {
    val config by viewModel.config.collectAsState()
    val logoPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        uri?.let { viewModel.update { c -> c.copy(customLogoUri = it.toString()) } }
    }

    val colors = androidx.compose.material3.MaterialTheme.colorScheme

    Scaffold(
        containerColor = colors.background,
        topBar = {
            TopAppBar(
                title = { Text("Watermark Studio", color = colors.onSurface, fontWeight = FontWeight.SemiBold) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = colors.onSurface)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = colors.surface)
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item {
                // Live Visual Preview Card
                val previewLines = TimestampFormatter.buildWatermarkLines(System.currentTimeMillis(), config, null)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(180.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFF388BFF))
                        .padding(16.dp),
                    contentAlignment = when (config.position) {
                        WatermarkPosition.TOP_LEFT -> Alignment.TopStart
                        WatermarkPosition.TOP_CENTER -> Alignment.TopCenter
                        WatermarkPosition.TOP_RIGHT -> Alignment.TopEnd
                        WatermarkPosition.BOTTOM_LEFT -> Alignment.BottomStart
                        WatermarkPosition.BOTTOM_CENTER -> Alignment.BottomCenter
                        WatermarkPosition.BOTTOM_RIGHT -> Alignment.BottomEnd
                    }
                ) {
                    if (config.enabled) {
                        Column(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (config.backgroundEnabled) Color(config.backgroundColorHex) else Color.Transparent)
                                .then(if (config.borderEnabled) Modifier.border(1.dp, Color(config.template.accentHex), RoundedCornerShape(12.dp)) else Modifier)
                                .padding(config.paddingDp.dp)
                        ) {
                            previewLines.forEachIndexed { i, line ->
                                Text(
                                    line,
                                    color = Color(config.textColorHex).copy(alpha = config.opacity),
                                    fontSize = if (i == 0) config.textSizeSp.sp else (config.textSizeSp * 0.8f).sp,
                                    fontWeight = if (i == 0) FontWeight.Bold else FontWeight.Normal
                                )
                            }
                        }
                    } else {
                        Text("Watermark Disabled", color = Color.White, modifier = Modifier.align(Alignment.Center))
                    }
                }
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(colors.surface).padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Enable Watermark", color = colors.onSurface, fontWeight = FontWeight.Medium)
                    Switch(checked = config.enabled, onCheckedChange = { v -> viewModel.update { it.copy(enabled = v) } })
                }
            }

            item {
                Text("10 Free Templates", color = colors.onSurface, fontWeight = FontWeight.SemiBold)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.padding(top = 8.dp)) {
                    items(WatermarkTemplate.entries) { tpl ->
                        val active = config.template == tpl
                        Column(
                            modifier = Modifier
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (active) MaleoPrimary else colors.surface)
                                .border(1.dp, if (active) MaleoAccent else colors.outline, RoundedCornerShape(14.dp))
                                .clickable { viewModel.applyTemplate(tpl) }
                                .padding(horizontal = 14.dp, vertical = 10.dp)
                        ) {
                            Text(
                                tpl.displayName,
                                color = if (active) Color.White else colors.onSurface,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp
                            )
                            Text(
                                tpl.defaultPosition.label,
                                color = if (active) Color.White.copy(alpha = 0.85f) else colors.onSurfaceVariant,
                                fontSize = 11.sp
                            )
                        }
                    }
                }
            }

            item {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = config.customLocationName,
                        onValueChange = { locName -> viewModel.update { it.copy(customLocationName = locName) } },
                        label = { Text("Location Name (Override Maps / GPS)") },
                        placeholder = { Text("Leave blank to use automatic GPS address") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = config.customText,
                        onValueChange = { txt -> viewModel.update { it.copy(customText = txt) } },
                        label = { Text("Custom Field Note / Project Label") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                }
            }

            item {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(onClick = { logoPicker.launch("image/*") }) {
                        Text(if (config.customLogoUri == null) "Import Custom Logo" else "Change Logo")
                    }
                    if (config.customLogoUri != null) {
                        Button(onClick = { viewModel.update { it.copy(customLogoUri = null) } }) {
                            Text("Remove Logo")
                        }
                    }
                }
            }

            item {
                Text("Date Format", color = colors.onSurface, fontWeight = FontWeight.SemiBold)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(top = 6.dp)) {
                    items(DateFormatOption.entries) { opt ->
                        val selected = config.dateFormat == opt
                        Text(
                            opt.label,
                            color = if (selected) Color.White else colors.onSurface,
                            fontSize = 12.sp,
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (selected) MaleoPrimary else colors.surface)
                                .border(1.dp, if (selected) MaleoPrimary else colors.outline, RoundedCornerShape(10.dp))
                                .clickable { viewModel.update { it.copy(dateFormat = opt) } }
                                .padding(horizontal = 12.dp, vertical = 8.dp)
                        )
                    }
                }
            }

            item {
                Text("GPS Display Mode", color = colors.onSurface, fontWeight = FontWeight.SemiBold)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(top = 6.dp)) {
                    items(GpsDisplayMode.entries) { mode ->
                        val selected = config.gpsMode == mode
                        Text(
                            mode.label,
                            color = if (selected) Color.White else colors.onSurface,
                            fontSize = 12.sp,
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (selected) MaleoPrimary else colors.surface)
                                .border(1.dp, if (selected) MaleoPrimary else colors.outline, RoundedCornerShape(10.dp))
                                .clickable { viewModel.update { it.copy(gpsMode = mode) } }
                                .padding(horizontal = 12.dp, vertical = 8.dp)
                        )
                    }
                }
            }

            item {
                Text("Watermark Position", color = colors.onSurface, fontWeight = FontWeight.SemiBold)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(top = 6.dp)) {
                    items(WatermarkPosition.entries) { pos ->
                        val selected = config.position == pos
                        Text(
                            pos.label,
                            color = if (selected) Color(0xFF0F172A) else colors.onSurface,
                            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal,
                            fontSize = 12.sp,
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (selected) MaleoAccent else colors.surface)
                                .border(1.dp, if (selected) MaleoAccent else colors.outline, RoundedCornerShape(10.dp))
                                .clickable { viewModel.update { it.copy(position = pos) } }
                                .padding(horizontal = 12.dp, vertical = 8.dp)
                        )
                    }
                }
            }

            item {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(colors.surface)
                        .border(1.dp, colors.outline, RoundedCornerShape(14.dp))
                        .padding(14.dp)
                ) {
                    Text("Text Size: ${config.textSizeSp.toInt()}sp", color = colors.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                    Slider(
                        value = config.textSizeSp,
                        onValueChange = { s -> viewModel.update { it.copy(textSizeSp = s) } },
                        valueRange = 11f..24f
                    )
                    Text("Opacity: ${(config.opacity * 100).toInt()}%", color = colors.onSurface, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                    Slider(
                        value = config.opacity,
                        onValueChange = { o -> viewModel.update { it.copy(opacity = o) } },
                        valueRange = 0.35f..1f
                    )
                }
            }
        }
    }
}
