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

    val ArrowBack: ImageVector by lazy {
        icon("ArrowBack") {
            moveTo(20f, 11f)
            horizontalLineTo(7.83f)
            lineTo(13.42f, 5.41f)
            lineTo(12f, 4f)
            lineTo(4f, 12f)
            lineTo(12f, 20f)
            lineTo(13.41f, 18.59f)
            lineTo(7.83f, 13f)
            horizontalLineTo(20f)
            verticalLineTo(11f)
            close()
        }
    }

    val Share: ImageVector by lazy {
        icon("Share") {
            moveTo(18f, 16.08f)
            curveTo(17.24f, 16.08f, 16.56f, 16.38f, 16.04f, 16.85f)
            lineTo(8.91f, 12.7f)
            curveTo(8.96f, 12.47f, 9f, 12.24f, 9f, 12f)
            reflectiveCurveTo(8.96f, 11.53f, 8.91f, 11.3f)
            lineTo(15.96f, 7.19f)
            curveTo(16.5f, 7.69f, 17.21f, 8f, 18f, 8f)
            curveTo(19.66f, 8f, 21f, 6.66f, 21f, 5f)
            reflectiveCurveTo(19.66f, 2f, 18f, 2f)
            reflectiveCurveTo(15f, 3.34f, 15f, 5f)
            curveTo(15f, 5.24f, 15.04f, 5.47f, 15.09f, 5.7f)
            lineTo(8.04f, 9.81f)
            curveTo(7.5f, 9.31f, 6.79f, 9f, 6f, 9f)
            curveTo(4.34f, 9f, 3f, 10.34f, 3f, 12f)
            reflectiveCurveTo(4.34f, 15f, 6f, 15f)
            curveTo(6.79f, 15f, 7.5f, 14.69f, 8.04f, 14.19f)
            lineTo(15.16f, 18.35f)
            curveTo(15.11f, 18.56f, 15.08f, 18.78f, 15.08f, 19f)
            curveTo(15.08f, 20.61f, 16.39f, 21.92f, 18f, 21.92f)
            reflectiveCurveTo(20.92f, 20.61f, 20.92f, 19f)
            reflectiveCurveTo(19.61f, 16.08f, 18f, 16.08f)
            close()
        }
    }

    val Delete: ImageVector by lazy {
        icon("Delete") {
            moveTo(6f, 19f)
            curveTo(6f, 20.1f, 6.9f, 21f, 8f, 21f)
            horizontalLineTo(16f)
            curveTo(17.1f, 21f, 18f, 20.1f, 18f, 19f)
            verticalLineTo(7f)
            horizontalLineTo(6f)
            verticalLineTo(19f)
            close()
            moveTo(19f, 4f)
            horizontalLineTo(15.5f)
            lineTo(14.5f, 3f)
            horizontalLineTo(9.5f)
            lineTo(8.5f, 4f)
            horizontalLineTo(5f)
            verticalLineTo(6f)
            horizontalLineTo(19f)
            verticalLineTo(4f)
            close()
        }
    }

    val Settings: ImageVector by lazy {
        icon("Settings") {
            moveTo(19.14f, 12.94f)
            curveTo(19.18f, 12.64f, 19.2f, 12.33f, 19.2f, 12f)
            reflectiveCurveTo(19.18f, 11.36f, 19.14f, 11.06f)
            lineTo(21.16f, 9.48f)
            curveTo(21.34f, 9.34f, 21.39f, 9.07f, 21.28f, 8.87f)
            lineTo(19.36f, 5.55f)
            curveTo(19.24f, 5.33f, 18.99f, 5.26f, 18.77f, 5.33f)
            lineTo(16.38f, 6.29f)
            curveTo(15.88f, 5.91f, 15.35f, 5.59f, 14.76f, 5.35f)
            lineTo(14.4f, 2.81f)
            curveTo(14.36f, 2.57f, 14.16f, 2.4f, 13.92f, 2.4f)
            horizontalLineTo(10.08f)
            curveTo(9.84f, 2.4f, 9.65f, 2.57f, 9.61f, 2.81f)
            lineTo(9.25f, 5.35f)
            curveTo(8.66f, 5.59f, 8.12f, 5.92f, 7.63f, 6.29f)
            lineTo(5.24f, 5.33f)
            curveTo(5.02f, 5.25f, 4.77f, 5.33f, 4.65f, 5.55f)
            lineTo(2.74f, 8.87f)
            curveTo(2.62f, 9.08f, 2.66f, 9.34f, 2.86f, 9.48f)
            lineTo(4.88f, 11.06f)
            curveTo(4.84f, 11.36f, 4.8f, 11.69f, 4.8f, 12f)
            reflectiveCurveTo(4.82f, 12.64f, 4.86f, 12.94f)
            lineTo(2.84f, 14.52f)
            curveTo(2.66f, 14.66f, 2.61f, 14.93f, 2.72f, 15.13f)
            lineTo(4.64f, 18.45f)
            curveTo(4.76f, 18.67f, 5.01f, 18.74f, 5.23f, 18.67f)
            lineTo(7.62f, 17.71f)
            curveTo(8.12f, 18.09f, 8.65f, 18.41f, 9.24f, 18.65f)
            lineTo(9.6f, 21.19f)
            curveTo(9.65f, 21.43f, 9.84f, 21.6f, 10.08f, 21.6f)
            horizontalLineTo(13.92f)
            curveTo(14.16f, 21.6f, 14.36f, 21.43f, 14.39f, 21.19f)
            lineTo(14.75f, 18.65f)
            curveTo(15.34f, 18.41f, 15.88f, 18.09f, 16.37f, 17.71f)
            lineTo(18.76f, 18.67f)
            curveTo(18.98f, 18.75f, 19.23f, 18.67f, 19.35f, 18.45f)
            lineTo(21.27f, 15.13f)
            curveTo(21.39f, 14.91f, 21.34f, 14.66f, 21.15f, 14.52f)
            lineTo(19.14f, 12.94f)
            close()
            moveTo(12f, 15.6f)
            curveTo(10.02f, 15.6f, 8.4f, 13.98f, 8.4f, 12f)
            reflectiveCurveTo(10.02f, 8.4f, 12f, 8.4f)
            reflectiveCurveTo(15.6f, 10.02f, 15.6f, 12f)
            reflectiveCurveTo(13.98f, 15.6f, 12f, 15.6f)
            close()
        }
    }

    val PlayArrow: ImageVector by lazy {
        icon("PlayArrow") {
            moveTo(8f, 5f)
            verticalLineTo(19f)
            lineTo(19f, 12f)
            close()
        }
    }

    val ScreenRotation: ImageVector by lazy {
        icon("ScreenRotation") {
            moveTo(16.48f, 2.52f)
            curveTo(19.75f, 4.05f, 22.09f, 7.24f, 22.45f, 11f)
            horizontalLineTo(23.95f)
            curveTo(23.44f, 4.84f, 18.29f, 0f, 12f, 0f)
            lineTo(11.34f, 0.03f)
            lineTo(15.15f, 3.84f)
            lineTo(16.48f, 2.52f)
            close()
            moveTo(10.23f, 1.75f)
            curveTo(9.64f, 1.16f, 8.69f, 1.16f, 8.11f, 1.75f)
            lineTo(1.75f, 8.11f)
            curveTo(1.16f, 8.7f, 1.16f, 9.65f, 1.75f, 10.23f)
            lineTo(13.76f, 22.24f)
            curveTo(14.35f, 22.83f, 15.3f, 22.83f, 15.88f, 22.24f)
            lineTo(22.24f, 15.88f)
            curveTo(22.83f, 15.29f, 22.83f, 14.34f, 22.24f, 13.76f)
            lineTo(10.23f, 1.75f)
            close()
            moveTo(14.83f, 21.19f)
            lineTo(2.81f, 9.17f)
            lineTo(9.17f, 2.81f)
            lineTo(21.19f, 14.83f)
            lineTo(14.83f, 21.19f)
            close()
            moveTo(7.52f, 21.48f)
            curveTo(4.25f, 19.94f, 1.91f, 16.76f, 1.55f, 13f)
            horizontalLineTo(0.05f)
            curveTo(0.56f, 19.16f, 5.71f, 24f, 12f, 24f)
            lineTo(12.66f, 23.97f)
            lineTo(8.85f, 20.16f)
            lineTo(7.52f, 21.48f)
            close()
        }
    }
}
