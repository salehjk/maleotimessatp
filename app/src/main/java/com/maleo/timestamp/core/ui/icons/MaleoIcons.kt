package com.maleo.timestamp.core.ui.icons

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathBuilder
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.unit.dp

/**
 * Lightweight inline Material vector icons for MALEO Timestamp.
 * Replaces the ~16 MB `material-icons-extended` dependency so the APK stays ultra-light.
 */
object MaleoIcons {

    private fun icon(name: String, draw: PathBuilder.() -> Unit): ImageVector =
        ImageVector.Builder(
            name = name,
            defaultWidth = 24.dp,
            defaultHeight = 24.dp,
            viewportWidth = 24f,
            viewportHeight = 24f
        ).apply {
            path(fill = SolidColor(Color.Black)) { draw() }
        }.build()

    val FlashOn: ImageVector by lazy {
        icon("FlashOn") {
            moveTo(7f, 2f)
            verticalLineTo(13f)
            horizontalLineTo(10f)
            verticalLineTo(22f)
            lineTo(17f, 10f)
            horizontalLineTo(13f)
            lineTo(17f, 2f)
            close()
        }
    }

    val FlashOff: ImageVector by lazy {
        icon("FlashOff") {
            moveTo(3.27f, 3f)
            lineTo(2f, 4.27f)
            lineTo(7f, 9.27f)
            verticalLineTo(13f)
            horizontalLineTo(10f)
            verticalLineTo(22f)
            lineTo(13.58f, 15.86f)
            lineTo(17.73f, 20f)
            lineTo(19f, 18.73f)
            close()
            moveTo(17f, 10f)
            horizontalLineTo(13f)
            lineTo(17f, 2f)
            horizontalLineTo(7f)
            verticalLineTo(4.18f)
            lineTo(15.46f, 12.64f)
            close()
        }
    }

    val FlashAuto: ImageVector by lazy {
        icon("FlashAuto") {
            moveTo(3f, 2f)
            verticalLineTo(14f)
            horizontalLineTo(6f)
            verticalLineTo(23f)
            lineTo(13f, 11f)
            horizontalLineTo(9f)
            lineTo(13f, 2f)
            close()
            moveTo(19f, 2f)
            horizontalLineTo(17f)
            lineTo(13.8f, 11f)
            horizontalLineTo(15.7f)
            lineTo(16.4f, 9f)
            horizontalLineTo(19.6f)
            lineTo(20.3f, 11f)
            horizontalLineTo(22.2f)
            close()
            moveTo(16.85f, 7.65f)
            lineTo(18f, 4f)
            lineTo(19.15f, 7.65f)
            close()
        }
    }

    val Timer: ImageVector by lazy {
        icon("Timer") {
            moveTo(9f, 1f)
            horizontalLineTo(15f)
            verticalLineTo(3f)
            horizontalLineTo(9f)
            close()
            moveTo(11f, 8f)
            horizontalLineTo(13f)
            verticalLineTo(14f)
            horizontalLineTo(11f)
            close()
            moveTo(19.03f, 7.39f)
            lineTo(20.45f, 5.97f)
            curveTo(20.02f, 5.46f, 19.55f, 4.98f, 19.04f, 4.56f)
            lineTo(17.62f, 5.98f)
            curveTo(16.07f, 4.74f, 14.12f, 4f, 12f, 4f)
            curveTo(7.03f, 4f, 3f, 8.03f, 3f, 13f)
            reflectiveCurveTo(7.02f, 22f, 12f, 22f)
            reflectiveCurveTo(21f, 17.97f, 21f, 13f)
            curveTo(21f, 10.88f, 20.26f, 8.93f, 19.03f, 7.39f)
            close()
            moveTo(12f, 20f)
            curveTo(8.13f, 20f, 5f, 16.87f, 5f, 13f)
            reflectiveCurveTo(8.13f, 6f, 12f, 6f)
            reflectiveCurveTo(19f, 9.13f, 19f, 13f)
            reflectiveCurveTo(15.87f, 20f, 12f, 20f)
            close()
        }
    }

    val GridOn: ImageVector by lazy {
        icon("GridOn") {
            moveTo(20f, 2f)
            horizontalLineTo(4f)
            curveTo(2.9f, 2f, 2f, 2.9f, 2f, 4f)
            verticalLineTo(20f)
            curveTo(2f, 21.1f, 2.9f, 22f, 4f, 22f)
            horizontalLineTo(20f)
            curveTo(21.1f, 22f, 22f, 21.1f, 22f, 20f)
            verticalLineTo(4f)
            curveTo(22f, 2.9f, 21.1f, 2f, 20f, 2f)
            close()
            moveTo(8f, 20f)
            horizontalLineTo(4f)
            verticalLineTo(16f)
            horizontalLineTo(8f)
            close()
            moveTo(8f, 14f)
            horizontalLineTo(4f)
            verticalLineTo(10f)
            horizontalLineTo(8f)
            close()
            moveTo(8f, 8f)
            horizontalLineTo(4f)
            verticalLineTo(4f)
            horizontalLineTo(8f)
            close()
            moveTo(14f, 20f)
            horizontalLineTo(10f)
            verticalLineTo(16f)
            horizontalLineTo(14f)
            close()
            moveTo(14f, 14f)
            horizontalLineTo(10f)
            verticalLineTo(10f)
            horizontalLineTo(14f)
            close()
            moveTo(14f, 8f)
            horizontalLineTo(10f)
            verticalLineTo(4f)
            horizontalLineTo(14f)
            close()
            moveTo(20f, 20f)
            horizontalLineTo(16f)
            verticalLineTo(16f)
            horizontalLineTo(20f)
            close()
            moveTo(20f, 14f)
            horizontalLineTo(16f)
            verticalLineTo(10f)
            horizontalLineTo(20f)
            close()
            moveTo(20f, 8f)
            horizontalLineTo(16f)
            verticalLineTo(4f)
            horizontalLineTo(20f)
            close()
        }
    }

    val EditLocation: ImageVector by lazy {
        icon("EditLocation") {
            moveTo(12f, 2f)
            curveTo(8.13f, 2f, 5f, 5.13f, 5f, 9f)
            curveTo(5f, 14.25f, 12f, 22f, 12f, 22f)
            reflectiveCurveTo(19f, 14.25f, 19f, 9f)
            curveTo(19f, 5.13f, 15.87f, 2f, 12f, 2f)
            close()
            moveTo(12f, 11.5f)
            curveTo(10.62f, 11.5f, 9.5f, 10.38f, 9.5f, 9f)
            reflectiveCurveTo(10.62f, 6.5f, 12f, 6.5f)
            reflectiveCurveTo(14.5f, 7.62f, 14.5f, 9f)
            reflectiveCurveTo(13.38f, 11.5f, 12f, 11.5f)
            close()
        }
    }

    val WatermarkSpark: ImageVector by lazy {
        icon("WatermarkSpark") {
            moveTo(19f, 3f)
            lineTo(17.74f, 5.75f)
            lineTo(15f, 7f)
            lineTo(17.74f, 8.26f)
            lineTo(19f, 11f)
            lineTo(20.25f, 8.26f)
            lineTo(23f, 7f)
            lineTo(20.25f, 5.75f)
            close()
            moveTo(14.37f, 7.29f)
            curveTo(13.98f, 6.9f, 13.35f, 6.9f, 12.96f, 7.29f)
            lineTo(2.29f, 17.96f)
            curveTo(1.9f, 18.35f, 1.9f, 18.98f, 2.29f, 19.37f)
            lineTo(4.63f, 21.71f)
            curveTo(5.02f, 22.1f, 5.65f, 22.1f, 6.04f, 21.71f)
            lineTo(16.71f, 11.04f)
            curveTo(17.1f, 10.65f, 17.1f, 10.02f, 16.71f, 9.63f)
            close()
            moveTo(13.67f, 11.24f)
            lineTo(12.76f, 10.33f)
            lineTo(13.67f, 9.42f)
            lineTo(14.58f, 10.33f)
            close()
        }
    }

    val PhotoLibrary: ImageVector by lazy {
        icon("PhotoLibrary") {
            moveTo(22f, 16f)
            verticalLineTo(4f)
            curveTo(22f, 2.9f, 21.1f, 2f, 20f, 2f)
            horizontalLineTo(8f)
            curveTo(6.9f, 2f, 6f, 2.9f, 6f, 4f)
            verticalLineTo(16f)
            curveTo(6f, 17.1f, 6.9f, 18f, 8f, 18f)
            horizontalLineTo(20f)
            curveTo(21.1f, 18f, 22f, 17.1f, 22f, 16f)
            close()
            moveTo(11f, 12f)
            lineTo(13.03f, 14.71f)
            lineTo(16f, 11f)
            lineTo(20f, 16f)
            horizontalLineTo(8f)
            close()
            moveTo(2f, 6f)
            verticalLineTo(20f)
            curveTo(2f, 21.1f, 2.9f, 22f, 4f, 22f)
            horizontalLineTo(18f)
            verticalLineTo(20f)
            horizontalLineTo(4f)
            verticalLineTo(6f)
            close()
        }
    }

    val Stop: ImageVector by lazy {
        icon("Stop") {
            moveTo(6f, 6f)
            horizontalLineTo(18f)
            verticalLineTo(18f)
            horizontalLineTo(6f)
            close()
        }
    }

    val Pause: ImageVector by lazy {
        icon("Pause") {
            moveTo(6f, 19f)
            horizontalLineTo(10f)
            verticalLineTo(5f)
            horizontalLineTo(6f)
            close()
            moveTo(14f, 5f)
            verticalLineTo(19f)
            horizontalLineTo(18f)
            verticalLineTo(5f)
            close()
        }
    }

    val CameraSwitch: ImageVector by lazy {
        icon("CameraSwitch") {
            moveTo(16f, 7f)
            horizontalLineTo(15f)
            lineTo(14f, 6f)
            horizontalLineTo(10f)
            lineTo(9f, 7f)
            horizontalLineTo(8f)
            curveTo(6.9f, 7f, 6f, 7.9f, 6f, 9f)
            verticalLineTo(15f)
            curveTo(6f, 16.1f, 6.9f, 17f, 8f, 17f)
            horizontalLineTo(16f)
            curveTo(17.1f, 17f, 18f, 16.1f, 18f, 15f)
            verticalLineTo(9f)
            curveTo(18f, 7.9f, 17.1f, 7f, 16f, 7f)
            close()
            moveTo(12f, 14f)
            curveTo(10.9f, 14f, 10f, 13.1f, 10f, 12f)
            reflectiveCurveTo(10.9f, 10f, 12f, 10f)
            reflectiveCurveTo(14f, 10.9f, 14f, 12f)
            reflectiveCurveTo(13.1f, 14f, 12f, 14f)
            close()
            moveTo(8.57f, 0.52f)
            lineTo(13.05f, 5f)
            verticalLineTo(2.05f)
            curveTo(17.77f, 2.56f, 21.53f, 6.32f, 21.96f, 11.05f)
            horizontalLineTo(24f)
            curveTo(23.51f, 4.86f, 18.32f, 0f, 12f, 0f)
            curveTo(10.81f, 0f, 9.66f, 0.18f, 8.57f, 0.52f)
            close()
            moveTo(15.43f, 23.48f)
            lineTo(10.95f, 19f)
            verticalLineTo(21.95f)
            curveTo(6.23f, 21.44f, 2.47f, 17.68f, 2.04f, 12.95f)
            horizontalLineTo(0f)
            curveTo(0.49f, 19.14f, 5.68f, 24f, 12f, 24f)
            curveTo(13.19f, 24f, 14.34f, 23.82f, 15.43f, 23.48f)
            close()
        }
    }

    val PdfReport: ImageVector by lazy {
        icon("PdfReport") {
            moveTo(20f, 2f)
            horizontalLineTo(8f)
            curveTo(6.9f, 2f, 6f, 2.9f, 6f, 4f)
            verticalLineTo(16f)
            curveTo(6f, 17.1f, 6.9f, 18f, 8f, 18f)
            horizontalLineTo(20f)
            curveTo(21.1f, 18f, 22f, 17.1f, 22f, 16f)
            verticalLineTo(4f)
            curveTo(22f, 2.9f, 21.1f, 2f, 20f, 2f)
            close()
            moveTo(11.5f, 9.5f)
            curveTo(11.5f, 10.33f, 10.83f, 11f, 10f, 11f)
            horizontalLineTo(9f)
            verticalLineTo(13f)
            horizontalLineTo(7.5f)
            verticalLineTo(7f)
            horizontalLineTo(10f)
            curveTo(10.83f, 7f, 11.5f, 7.67f, 11.5f, 8.5f)
            close()
            moveTo(16.5f, 11.5f)
            curveTo(16.5f, 12.33f, 15.83f, 13f, 15f, 13f)
            horizontalLineTo(12.5f)
            verticalLineTo(7f)
            horizontalLineTo(15f)
            curveTo(15.83f, 7f, 16.5f, 7.67f, 16.5f, 8.5f)
            close()
            moveTo(20.5f, 8.5f)
            horizontalLineTo(19f)
            verticalLineTo(9.5f)
            horizontalLineTo(20.5f)
            verticalLineTo(11f)
            horizontalLineTo(19f)
            verticalLineTo(13f)
            horizontalLineTo(17.5f)
            verticalLineTo(7f)
            horizontalLineTo(20.5f)
            close()
            moveTo(4f, 6f)
            horizontalLineTo(2f)
            verticalLineTo(20f)
            curveTo(2f, 21.1f, 2.9f, 22f, 4f, 22f)
            horizontalLineTo(18f)
            verticalLineTo(20f)
            horizontalLineTo(4f)
            close()
        }
    }

    val PlayCircle: ImageVector by lazy {
        icon("PlayCircle") {
            moveTo(12f, 2f)
            curveTo(6.48f, 2f, 2f, 6.48f, 2f, 12f)
            reflectiveCurveTo(6.48f, 22f, 12f, 22f)
            reflectiveCurveTo(22f, 17.52f, 22f, 12f)
            reflectiveCurveTo(17.52f, 2f, 12f, 2f)
            close()
            moveTo(10f, 16.5f)
            verticalLineTo(7.5f)
            lineTo(16f, 12f)
            close()
        }
    }
}
