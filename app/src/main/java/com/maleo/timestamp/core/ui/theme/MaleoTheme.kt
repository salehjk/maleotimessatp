package com.maleo.timestamp.core.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import com.maleo.timestamp.domain.model.ThemeMode

val MaleoBackground = Color(0xFF101522)
val MaleoSurface = Color(0xFF1B2333)
val MaleoPrimary = Color(0xFF3987FF)
val MaleoTextPrimary = Color(0xFFFFFFFF)
val MaleoTextSecondary = Color(0xFFAAB4C5)
val MaleoSuccess = Color(0xFF35C98A)
val MaleoAccent = Color(0xFFFFB52E)

private val MaleoDarkScheme = darkColorScheme(
    primary = MaleoPrimary,
    onPrimary = Color.White,
    secondary = MaleoAccent,
    onSecondary = MaleoBackground,
    tertiary = MaleoSuccess,
    background = MaleoBackground,
    onBackground = MaleoTextPrimary,
    surface = MaleoSurface,
    onSurface = MaleoTextPrimary,
    onSurfaceVariant = MaleoTextSecondary
)

private val MaleoLightScheme = lightColorScheme(
    primary = MaleoPrimary,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFE3EEFF),
    onPrimaryContainer = Color(0xFF0A2E6E),
    secondary = MaleoAccent,
    onSecondary = MaleoBackground,
    secondaryContainer = Color(0xFFFFF4DB),
    onSecondaryContainer = Color(0xFF6B3F00),
    tertiary = MaleoSuccess,
    onTertiary = Color.White,
    background = Color(0xFFF7FAFF),
    onBackground = Color(0xFF0F172A),
    surface = Color.White,
    onSurface = Color(0xFF0F172A),
    surfaceVariant = Color(0xFFEEF4FF),
    onSurfaceVariant = Color(0xFF475569),
    outline = Color(0xFFDCE5F2)
)

@Composable
fun MaleoTimestampTheme(
    themeMode: ThemeMode = ThemeMode.LIGHT,
    content: @Composable () -> Unit
) {
    val useDark = when (themeMode) {
        ThemeMode.DARK -> true
        ThemeMode.LIGHT -> false
        ThemeMode.SYSTEM -> isSystemInDarkTheme()
    }
    MaterialTheme(
        colorScheme = if (useDark) MaleoDarkScheme else MaleoLightScheme,
        content = content
    )
}
