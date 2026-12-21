package com.maleo.timestamp.core.media

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.StatFs
import android.provider.MediaStore
import androidx.exifinterface.media.ExifInterface
import com.maleo.timestamp.domain.model.LocationSnapshot
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileInputStream
import java.io.IOException
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class MediaStoreRepository @Inject constructor(
    @ApplicationContext private val context: Context
) {
    fun hasEnoughStorage(minBytes: Long = 20L * 1024 * 1024): Boolean {
        return runCatching {
            val stat = StatFs(Environment.getDataDirectory().path)
            stat.availableBytes >= minBytes
        }.getOrDefault(true)
    }

    suspend fun saveBitmapToGallery(
        bitmap: Bitmap,
        filename: String,
        jpegQuality: Int,
        location: LocationSnapshot?
    ): Result<Pair<Uri, Long>> = withContext(Dispatchers.IO) {
        if (!hasEnoughStorage()) {
            return@withContext Result.failure(IOException("Insufficient device storage"))
        }
        runCatching {
            val resolver = context.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.Images.Media.DISPLAY_NAME, filename)
                put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/MALEO")
                    put(MediaStore.Images.Media.IS_PENDING, 1)
                }
            }
            val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
                ?: throw IOException("Failed to create MediaStore image entry")

            resolver.openOutputStream(uri)?.use { out ->
                if (!bitmap.compress(Bitmap.CompressFormat.JPEG, jpegQuality.coerceIn(60, 100), out)) {
                    throw IOException("Failed to compress JPEG bitmap")
                }
            } ?: throw IOException("Unable to open MediaStore output stream")

            // Embed authentic EXIF GPS coordinates when available
            if (location != null && location.isAvailable && location.latitude != null && location.longitude != null) {
                runCatching {
                    resolver.openFileDescriptor(uri, "rw")?.use { pfd ->
                        val exif = ExifInterface(pfd.fileDescriptor)
                        exif.setLatLong(location.latitude, location.longitude)
                        exif.saveAttributes()
                    }
                }
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                values.clear()
                values.put(MediaStore.Images.Media.IS_PENDING, 0)
                resolver.update(uri, values, null, null)
            }

            val sizeBytes = queryFileSize(uri)
            uri to sizeBytes
        }
    }

    suspend fun saveVideoFileToGallery(
        sourceFile: File,
        filename: String
    ): Result<Pair<Uri, Long>> = withContext(Dispatchers.IO) {
        if (!hasEnoughStorage(sourceFile.length() + 10L * 1024 * 1024)) {
            return@withContext Result.failure(IOException("Insufficient storage for video export"))
        }
        runCatching {
            val resolver = context.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.Video.Media.DISPLAY_NAME, filename)
                put(MediaStore.Video.Media.MIME_TYPE, "video/mp4")
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    put(MediaStore.Video.Media.RELATIVE_PATH, "${Environment.DIRECTORY_MOVIES}/MALEO")
                    put(MediaStore.Video.Media.IS_PENDING, 1)
                }
            }
            val uri = resolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values)
                ?: throw IOException("Failed to create MediaStore video entry")

            resolver.openOutputStream(uri)?.use { out ->
                FileInputStream(sourceFile).use { input -> input.copyTo(out) }
            } ?: throw IOException("Unable to open video output stream")

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                values.clear()
                values.put(MediaStore.Video.Media.IS_PENDING, 0)
                resolver.update(uri, values, null, null)
            }

            uri to sourceFile.length()
        }
    }

    suspend fun deleteFromGallery(uriString: String): Boolean = withContext(Dispatchers.IO) {
        runCatching {
            context.contentResolver.delete(Uri.parse(uriString), null, null) > 0
        }.getOrDefault(false)
    }

    fun buildShareIntent(uriString: String, isVideo: Boolean): Intent {
        return Intent(Intent.ACTION_SEND).apply {
            type = if (isVideo) "video/mp4" else "image/jpeg"
            putExtra(Intent.EXTRA_STREAM, Uri.parse(uriString))
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
    }

    private fun queryFileSize(uri: Uri): Long {
        return context.contentResolver.query(uri, arrayOf(MediaStore.MediaColumns.SIZE), null, null, null)?.use { cursor ->
            if (cursor.moveToFirst()) cursor.getLong(0) else 0L
        } ?: 0L
    }
}
