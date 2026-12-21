package com.maleo.timestamp.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.maleo.timestamp.feature.camera.CameraScreen
import com.maleo.timestamp.feature.gallery.GalleryScreen
import com.maleo.timestamp.feature.photo_detail.PhotoDetailScreen
import com.maleo.timestamp.feature.settings.SettingsScreen
import com.maleo.timestamp.feature.watermark.WatermarkEditorScreen

object MaleoRoutes {
    const val CAMERA = "camera"
    const val WATERMARK = "watermark"
    const val GALLERY = "gallery"
    const val DETAIL = "detail/{mediaId}"
    const val SETTINGS = "settings"

    fun detail(mediaId: Long) = "detail/$mediaId"
}

@Composable
fun MaleoNavHost() {
    val navController = rememberNavController()

    NavHost(
        navController = navController,
        startDestination = MaleoRoutes.CAMERA
    ) {
        composable(MaleoRoutes.CAMERA) {
            CameraScreen(
                onOpenWatermark = { navController.navigate(MaleoRoutes.WATERMARK) },
                onOpenGallery = { navController.navigate(MaleoRoutes.GALLERY) },
                onOpenSettings = { navController.navigate(MaleoRoutes.SETTINGS) }
            )
        }
        composable(MaleoRoutes.WATERMARK) {
            WatermarkEditorScreen(onBack = { navController.popBackStack() })
        }
        composable(MaleoRoutes.GALLERY) {
            GalleryScreen(
                onBack = { navController.popBackStack() },
                onOpenDetail = { id -> navController.navigate(MaleoRoutes.detail(id)) }
            )
        }
        composable(
            route = MaleoRoutes.DETAIL,
            arguments = listOf(navArgument("mediaId") { type = NavType.LongType })
        ) { backStackEntry ->
            val id = backStackEntry.arguments?.getLong("mediaId") ?: 0L
            PhotoDetailScreen(
                mediaId = id,
                onBack = { navController.popBackStack() }
            )
        }
        composable(MaleoRoutes.SETTINGS) {
            SettingsScreen(onBack = { navController.popBackStack() })
        }
    }
}
