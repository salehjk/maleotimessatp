package com.maleo.timestamp.core.watermark

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.net.Uri
import androidx.exifinterface.media.ExifInterface
import com.maleo.timestamp.core.timestamp.TimestampFormatter
import com.maleo.timestamp.domain.model.LocationSnapshot
import com.maleo.timestamp.domain.model.WatermarkAlignment
import com.maleo.timestamp.domain.model.WatermarkConfig
import com.maleo.timestamp.domain.model.WatermarkPosition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.InputStream
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * Renders timestamp, GPS, custom logo, and template styling directly onto a Bitmap on a background thread.
 */
object WatermarkBitmapRenderer {

    suspend fun renderStampedBitmap(
        context: Context,
        source: Bitmap,
        shutterEpochMillis: Long,
        config: WatermarkConfig,
        location: LocationSnapshot?,
        quickNote: String = ""
    ): Bitmap = withContext(Dispatchers.Default) {
        val mutable = source.copy(Bitmap.Config.ARGB_8888, true)
        if (!config.enabled) return@withContext mutable

        val lines = TimestampFormatter.buildWatermarkLines(shutterEpochMillis, config, location, quickNote)
        if (lines.isEmpty()) return@withContext mutable

        val canvas = Canvas(mutable)
        val scale = min(mutable.width, mutable.height) / 1080f
        val primaryFontSize = config.textSizeSp * 2.15f * scale
        val secondaryFontSize = primaryFontSize * 0.78f
        val pad = config.paddingDp * 1.8f * scale
        val margin = 28f * scale
        val lineGap = config.lineSpacingDp * 1.8f * scale

        val typeface = when (config.fontFamily) {
            "Monospace" -> Typeface.MONOSPACE
            "Serif" -> Typeface.SERIF
            else -> Typeface.SANS_SERIF
        }

        val alphaInt = (config.opacity.coerceIn(0.15f, 1f) * 255f).roundToInt()

        val primaryPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = config.textColorHex.toInt()
            alpha = alphaInt
            textSize = primaryFontSize
            this.typeface = Typeface.create(typeface, Typeface.BOLD)
            if (config.shadowEnabled) {
                setShadowLayer(4f * scale, 1.5f * scale, 1.5f * scale, Color.argb(190, 0, 0, 0))
            }
        }

        val secondaryPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(alphaInt, 226, 232, 240)
            textSize = secondaryFontSize
            this.typeface = Typeface.create(typeface, Typeface.NORMAL)
            if (config.shadowEnabled) {
                setShadowLayer(3f * scale, 1f * scale, 1f * scale, Color.argb(180, 0, 0, 0))
            }
        }

        // Optional custom logo bitmap
        val customLogo: Bitmap? = config.customLogoUri?.let { uriString ->
            runCatching {
                context.contentResolver.openInputStream(Uri.parse(uriString))?.use { stream ->
                    BitmapFactory.decodeStream(stream)
                }
            }.getOrNull()
        }

        val logoSize = if (customLogo != null) (primaryFontSize * 2.2f).roundToInt() else 0
        val logoGap = if (customLogo != null) 16f * scale else 0f

        val textWidths = lines.mapIndexed { idx, line ->
            (if (idx == 0) primaryPaint else secondaryPaint).measureText(line)
        }
        val maxTextWidth = textWidths.maxOrNull() ?: 0f
        val totalTextHeight = lines.mapIndexed { idx, _ ->
            val fm = (if (idx == 0) primaryPaint else secondaryPaint).fontMetrics
            (fm.descent - fm.ascent)
        }.sum() + (lines.size - 1).coerceAtLeast(0) * lineGap

        val boxWidth = maxTextWidth + pad * 2f + logoSize + logoGap
        val boxHeight = max(totalTextHeight, logoSize.toFloat()) + pad * 2f

        val rawBoxLeft = when (config.position) {
            WatermarkPosition.TOP_LEFT, WatermarkPosition.BOTTOM_LEFT -> margin
            WatermarkPosition.TOP_CENTER, WatermarkPosition.BOTTOM_CENTER -> (mutable.width - boxWidth) / 2f
            WatermarkPosition.TOP_RIGHT, WatermarkPosition.BOTTOM_RIGHT -> mutable.width - boxWidth - margin
        }
        val rawBoxTop = when (config.position) {
            WatermarkPosition.TOP_LEFT, WatermarkPosition.TOP_CENTER, WatermarkPosition.TOP_RIGHT -> margin
            WatermarkPosition.BOTTOM_LEFT, WatermarkPosition.BOTTOM_CENTER, WatermarkPosition.BOTTOM_RIGHT -> mutable.height - boxHeight - margin
        }
        val boxLeft = rawBoxLeft.coerceIn(margin, (mutable.width - boxWidth - margin).coerceAtLeast(margin))
        val boxTop = rawBoxTop.coerceIn(margin, (mutable.height - boxHeight - margin).coerceAtLeast(margin))

        val rect = RectF(boxLeft, boxTop, boxLeft + boxWidth, boxTop + boxHeight)
        val cornerRadius = 16f * scale

        if (config.backgroundEnabled && (config.backgroundColorHex ushr 24) > 0) {
            val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = config.backgroundColorHex.toInt()
                style = Paint.Style.FILL
            }
            canvas.drawRoundRect(rect, cornerRadius, cornerRadius, bgPaint)
        }

        if (config.borderEnabled) {
            val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = config.template.accentHex.toInt()
                alpha = (alphaInt * 0.85f).roundToInt()
                style = Paint.Style.STROKE
                strokeWidth = 2.5f * scale
            }
            canvas.drawRoundRect(rect, cornerRadius, cornerRadius, borderPaint)
        }

        val textOriginLeft = boxLeft + pad + logoSize + logoGap
        if (customLogo != null) {
            val logoTop = boxTop + (boxHeight - logoSize) / 2f
            val dest = RectF(boxLeft + pad, logoTop, boxLeft + pad + logoSize, logoTop + logoSize)
            canvas.drawBitmap(customLogo, null, dest, Paint(Paint.FILTER_BITMAP_FLAG))
            customLogo.recycle()
        }

        var cursorY = boxTop + pad
        lines.forEachIndexed { idx, line ->
            val paint = if (idx == 0) primaryPaint else secondaryPaint
            val fm = paint.fontMetrics
            val lineHeight = fm.descent - fm.ascent
            val lineW = paint.measureText(line)
            val drawX = when (config.alignment) {
                WatermarkAlignment.START -> textOriginLeft
                WatermarkAlignment.CENTER -> textOriginLeft + (maxTextWidth - lineW) / 2f
                WatermarkAlignment.END -> textOriginLeft + (maxTextWidth - lineW)
            }
            canvas.drawText(line, drawX, cursorY - fm.ascent, paint)
            cursorY += lineHeight + lineGap
        }

        mutable
    }

    fun decodeWithCorrectOrientation(inputStreamProvider: () -> InputStream?): Bitmap? {
        val orientation = inputStreamProvider()?.use { stream ->
            ExifInterface(stream).getAttributeInt(
                ExifInterface.TAG_ORIENTATION,
                ExifInterface.ORIENTATION_NORMAL
            )
        } ?: ExifInterface.ORIENTATION_NORMAL

        val raw = inputStreamProvider()?.use { BitmapFactory.decodeStream(it) } ?: return null
        val degrees = when (orientation) {
            ExifInterface.ORIENTATION_ROTATE_90 -> 90f
            ExifInterface.ORIENTATION_ROTATE_180 -> 180f
            ExifInterface.ORIENTATION_ROTATE_270 -> 270f
            else -> 0f
        }
        if (degrees == 0f) return raw
        val matrix = Matrix().apply { postRotate(degrees) }
        val rotated = Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, matrix, true)
        if (rotated != raw) raw.recycle()
        return rotated
    }
}
