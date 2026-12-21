package com.maleo.timestamp.feature.photo_detail

import android.content.Intent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import coil.compose.AsyncImage
import com.maleo.timestamp.core.media.MediaStoreRepository
import com.maleo.timestamp.core.ui.theme.MaleoBackground
import com.maleo.timestamp.core.ui.theme.MaleoSurface
import com.maleo.timestamp.data.database.CapturedMediaDao
import com.maleo.timestamp.domain.model.CapturedMedia
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class PhotoDetailViewModel @Inject constructor(
    private val dao: CapturedMediaDao,
    val mediaStoreRepository: MediaStoreRepository
) : ViewModel() {
    var media by mutableStateOf<CapturedMedia?>(null)
        private set

    fun load(id: Long) {
        viewModelScope.launch { media = dao.getById(id)?.toDomain() }
    }

    fun saveQuickNote(id: Long, note: String) {
        viewModelScope.launch {
            dao.updateNote(id, note)
            media = media?.copy(quickNote = note)
        }
    }

    fun delete(item: CapturedMedia, onDeleted: () -> Unit) {
        viewModelScope.launch {
            mediaStoreRepository.deleteFromGallery(item.mediaStoreUri)
            dao.deleteById(item.id)
            onDeleted()
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PhotoDetailScreen(
    mediaId: Long,
    onBack: () -> Unit,
    viewModel: PhotoDetailViewModel = hiltViewModel()
) {
    val context = LocalContext.current
    LaunchedEffect(mediaId) { viewModel.load(mediaId) }
    val item = viewModel.media
    var noteDraft by remember(item?.id) { mutableStateOf(item?.quickNote ?: "") }
    var showOriginal by remember { mutableStateOf(false) }

    val colors = androidx.compose.material3.MaterialTheme.colorScheme

    Scaffold(
        containerColor = colors.background,
        topBar = {
            TopAppBar(
                title = { Text(item?.displayName ?: "Media Detail", color = colors.onSurface, fontSize = 15.sp) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = colors.onSurface)
                    }
                },
                actions = {
                    if (item != null) {
                        IconButton(onClick = {
                            val intent = viewModel.mediaStoreRepository.buildShareIntent(item.mediaStoreUri, item.isVideo)
                            context.startActivity(Intent.createChooser(intent, "Share via"))
                        }) {
                            Icon(Icons.Rounded.Share, contentDescription = "Share", tint = colors.onSurface)
                        }
                        IconButton(onClick = { viewModel.delete(item, onBack) }) {
                            Icon(Icons.Rounded.Delete, contentDescription = "Delete", tint = Color(0xFFEF4444))
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = colors.surface)
            )
        }
    ) { padding ->
        if (item == null) {
            Box(modifier = Modifier.fillMaxSize().padding(padding))
            return@Scaffold
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            val previewUri = if (showOriginal && item.originalBackupUri != null) item.originalBackupUri else item.mediaStoreUri
            AsyncImage(
                model = previewUri,
                contentDescription = item.displayName,
                contentScale = ContentScale.Fit,
                modifier = Modifier.fillMaxWidth().height(340.dp).clip(RoundedCornerShape(16.dp)).background(Color.Black)
            )

            if (item.originalBackupUri != null && !item.isVideo) {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(onClick = { showOriginal = !showOriginal }) {
                        Text(if (showOriginal) "Showing Original (Before)" else "Compare Before / After")
                    }
                }
            }

            Column(
                modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(colors.surface).padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text("Photo Information", color = colors.onSurface, fontWeight = FontWeight.Bold)
                Text("Timestamp: ${item.formattedTimestamp}", color = colors.onSurfaceVariant, fontSize = 13.sp)
                Text("Resolution: ${item.width} × ${item.height}", color = colors.onSurfaceVariant, fontSize = 13.sp)
                Text("Size: ${(item.sizeBytes / 1024)} KB", color = colors.onSurfaceVariant, fontSize = 13.sp)
                if (item.latitude != null && item.longitude != null) {
                    Text("GPS: ${item.latitude}, ${item.longitude}", color = Color(0xFF10B981), fontSize = 13.sp)
                }
                item.addressSummary?.let {
                    Text("Location: $it", color = colors.onSurfaceVariant, fontSize = 13.sp)
                }
            }

            OutlinedTextField(
                value = noteDraft,
                onValueChange = { noteDraft = it },
                label = { Text("Quick Note") },
                modifier = Modifier.fillMaxWidth()
            )
            Button(onClick = { viewModel.saveQuickNote(item.id, noteDraft) }) {
                Text("Save Note")
            }
        }
    }
}
