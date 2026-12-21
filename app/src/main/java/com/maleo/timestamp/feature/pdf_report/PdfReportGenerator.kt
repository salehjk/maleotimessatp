package com.maleo.timestamp.feature.pdf_report

import android.content.Context
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.net.Uri
import com.maleo.timestamp.domain.model.CapturedMedia
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream

/**
 * Generates an offline multi-page A4 PDF Photo Documentation Report containing
 * stamped photos, shutter timestamps, GPS coordinates, addresses, and quick notes.
 */
object PdfReportGenerator {

    suspend fun generateReport(
        context: Context,
        title: String,
        items: List<CapturedMedia>
    ): Result<File> = withContext(Dispatchers.IO) {
        runCatching {
            val document = PdfDocument()
            val pageWidth = 595 // A4 points
            val pageHeight = 842

            val headerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#101522")
                textSize = 18f
                typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            }
            val metaPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#334155")
                textSize = 11f
            }
            val notePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#0F172A")
                textSize = 12f
                typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            }

            items.filter { !it.isVideo }.forEachIndexed { index, media ->
                val pageInfo = PdfDocument.PageInfo.Builder(pageWidth, pageHeight, index + 1).create()
                val page = document.startPage(pageInfo)
                val canvas = page.canvas

                canvas.drawText("MALEO Timestamp — $title", 40f, 52f, headerPaint)
                canvas.drawText("Record ${index + 1} of ${items.size} · ${media.displayName}", 40f, 72f, metaPaint)

                val bmp = runCatching {
                    context.contentResolver.openInputStream(Uri.parse(media.mediaStoreUri))?.use {
                        BitmapFactory.decodeStream(it)
                    }
                }.getOrNull()

                if (bmp != null) {
                    val maxW = pageWidth - 80f
                    val maxH = 440f
                    val ratio = minOf(maxW / bmp.width, maxH / bmp.height)
                    val drawW = bmp.width * ratio
                    val drawH = bmp.height * ratio
                    val left = (pageWidth - drawW) / 2f
                    canvas.drawBitmap(bmp, null, RectF(left, 96f, left + drawW, 96f + drawH), Paint(Paint.FILTER_BITMAP_FLAG))
                    bmp.recycle()
                }

                var y = 568f
                canvas.drawText("Timestamp: ${media.formattedTimestamp}", 40f, y, notePaint)
                y += 22f
                if (media.latitude != null && media.longitude != null) {
                    canvas.drawText("GPS: ${media.latitude}, ${media.longitude}", 40f, y, metaPaint)
                    y += 18f
                }
                if (!media.addressSummary.isNullOrBlank()) {
                    canvas.drawText("Location: ${media.addressSummary}", 40f, y, metaPaint)
                    y += 18f
                }
                if (media.quickNote.isNotBlank()) {
                    y += 6f
                    canvas.drawText("Note: ${media.quickNote}", 40f, y, notePaint)
                }

                canvas.drawText(
                    "Device-clock documentation record generated locally by MALEO Timestamp.",
                    40f,
                    pageHeight - 36f,
                    metaPaint
                )
                document.finishPage(page)
            }

            val reportsDir = File(context.cacheDir, "reports").apply { mkdirs() }
            val outFile = File(reportsDir, "MALEO_Report_${System.currentTimeMillis()}.pdf")
            FileOutputStream(outFile).use { document.writeTo(it) }
            document.close()
            outFile
        }
    }
}
