package com.maleo.timestamp.feature.video

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.net.Uri
import androidx.annotation.OptIn
import androidx.media3.common.Effect
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.BitmapOverlay
import androidx.media3.effect.OverlayEffect
import androidx.media3.effect.TextureOverlay
import com.google.common.collect.ImmutableList
import androidx.media3.transformer.Composition
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.Transformer
import com.maleo.timestamp.core.timestamp.TimestampFormatter
import com.maleo.timestamp.domain.model.LocationSnapshot
import com.maleo.timestamp.domain.model.WatermarkConfig
import kotlinx.coroutines.suspendCancellableCoroutine
import java.io.File
import kotlin.coroutines.resume

/**
 * Burns live ticking timestamps, GPS, and watermark frames directly into recorded video
 * using Media3 Transformer + dynamic BitmapOverlay while preserving audio tracks.
 * If transformation fails, the original recorded video file is never deleted.
 */
class VideoTimestampProcessor(private val context: Context) {

    @OptIn(UnstableApi::class)
    suspend fun burnTimestampIntoVideo(
        rawVideoFile: File,
        outputVideoFile: File,
        recordingStartEpochMillis: Long,
        config: WatermarkConfig,
        location: LocationSnapshot?
    ): Result<File> = suspendCancellableCoroutine { continuation ->
        if (!config.enabled) {
            rawVideoFile.copyTo(outputVideoFile, overwrite = true)
            continuation.resume(Result.success(outputVideoFile))
            return@suspendCancellableCoroutine
        }

        val timestampOverlay = object : BitmapOverlay() {
            private var lastRenderedSecond = -1L
            private var cachedBitmap: Bitmap? = null

            override fun getBitmap(presentationTimeUs: Long): Bitmap {
                val elapsedSeconds = presentationTimeUs / 1_000_000L
                val existing = cachedBitmap
                if (existing != null && elapsedSeconds == lastRenderedSecond) {
                    return existing
                }
                lastRenderedSecond = elapsedSeconds
                val frameEpoch = recordingStartEpochMillis + (elapsedSeconds * 1000L)
                val lines = TimestampFormatter.buildWatermarkLines(frameEpoch, config, location)
                val bmp = renderOverlayCardBitmap(lines, config)
                cachedBitmap = bmp
                return bmp
            }
        }

        val videoEffects = listOf<Effect>(
            OverlayEffect(ImmutableList.of<TextureOverlay>(timestampOverlay))
        )
        val editedMediaItem = EditedMediaItem.Builder(MediaItem.fromUri(Uri.fromFile(rawVideoFile)))
            .setEffects(Effects(emptyList(), videoEffects))
            .build()

        val transformer = Transformer.Builder(context)
            .addListener(object : Transformer.Listener {
                override fun onCompleted(composition: Composition, exportResult: ExportResult) {
                    if (continuation.isActive) continuation.resume(Result.success(outputVideoFile))
                }

                override fun onError(
                    composition: Composition,
                    exportResult: ExportResult,
                    exportException: ExportException
                ) {
                    // Never delete rawVideoFile on transform failure
                    if (outputVideoFile.exists()) outputVideoFile.delete()
                    if (continuation.isActive) continuation.resume(Result.failure(exportException))
                }
            })
            .build()

        continuation.invokeOnCancellation { transformer.cancel() }
        transformer.start(editedMediaItem, outputVideoFile.absolutePath)
    }

    private fun renderOverlayCardBitmap(lines: List<String>, config: WatermarkConfig): Bitmap {
        val width = 760
        val height = 160
        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)

        if (config.backgroundEnabled) {
            val bg = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = config.backgroundColorHex.toInt()
            }
            canvas.drawRoundRect(RectF(8f, 8f, width - 8f, height - 8f), 20f, 20f, bg)
        }

        val primary = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = config.textColorHex.toInt()
            textSize = 36f
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            setShadowLayer(4f, 1.5f, 1.5f, Color.BLACK)
        }
        val secondary = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.rgb(226, 232, 240)
            textSize = 26f
            setShadowLayer(3f, 1f, 1f, Color.BLACK)
        }

        var y = 56f
        lines.take(3).forEachIndexed { index, text ->
            canvas.drawText(text, 28f, y, if (index == 0) primary else secondary)
            y += if (index == 0) 42f else 34f
        }
        return bitmap
    }
}
