# Build Guide — MALEO Timestamp (`com.maleo.timestamp`)

## Prasyarat Lingkungan Lokal
- **Android Studio Ladybug (2024.2.1+)** atau lebih baru
- **JDK 17**
- **Android SDK Platform 35** & Build-Tools 35.0.0
- **Gradle 8.9+** (otomatis diunduh saat membuka proyek di Android Studio)

## Langkah Build APK & AAB

1. Buka folder root proyek ini di **Android Studio** (file `settings.gradle.kts` dan `build.gradle.kts` berada di root).
2. Tunggu proses **Gradle Sync** selesai mengunduh dependency dari `gradle/libs.versions.toml`.
3. Jalankan pengujian unit dan build melalui terminal Android Studio:

```bash
# Unit test
./gradlew testDebugUnitTest

# Build Debug APK -> app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleDebug

# Build Release APK (siapkan signingConfig keystore terlebih dahulu)
# -> app/build/outputs/apk/release/app-release.apk
./gradlew assembleRelease

# Build Android App Bundle (Google Play)
# -> app/build/outputs/bundle/release/app-release.aab
./gradlew bundleRelease
```

## Catatan Lingkungan Preview Web
Lingkungan sandbox AI Studio tempat kode ini dibuat adalah runtime Node.js tanpa JDK / Android SDK, sehingga kompilasi binary `.apk` / `.aab` harus dijalankan di Android Studio lokal atau CI/CD Android (mis. GitHub Actions `ubuntu-latest` dengan `setup-java` v17).
