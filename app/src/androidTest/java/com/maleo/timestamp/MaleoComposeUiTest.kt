package com.maleo.timestamp

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import com.maleo.timestamp.core.ui.theme.MaleoTimestampTheme
import com.maleo.timestamp.domain.model.ThemeMode
import com.maleo.timestamp.domain.model.WatermarkTemplate
import androidx.compose.material3.Text
import org.junit.Rule
import org.junit.Test

class MaleoComposeUiTest {

    @get:Rule
    val composeRule = createComposeRule()

    @Test
    fun maleoTheme_rendersBrandAndTemplatesCleanly() {
        composeRule.setContent {
            MaleoTimestampTheme(themeMode = ThemeMode.DARK) {
                Text("MALEO Timestamp · ${WatermarkTemplate.entries.size} Templates")
            }
        }
        composeRule.onNodeWithText("MALEO Timestamp · 10 Templates").assertIsDisplayed()
    }
}
