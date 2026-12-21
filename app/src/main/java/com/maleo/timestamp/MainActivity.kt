package com.maleo.timestamp

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.maleo.timestamp.core.ui.theme.MaleoTimestampTheme
import com.maleo.timestamp.data.preferences.MaleoPreferencesRepository
import com.maleo.timestamp.domain.model.CameraSettings
import com.maleo.timestamp.navigation.MaleoNavHost
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject
    lateinit var preferencesRepository: MaleoPreferencesRepository

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            val settings by preferencesRepository.cameraSettings.collectAsState(initial = CameraSettings())
            MaleoTimestampTheme(themeMode = settings.themeMode) {
                MaleoNavHost()
            }
        }
    }
}
