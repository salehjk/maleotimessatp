# MALEO Timestamp (`com.maleo.timestamp`)

> **Capture the Moment. Keep the Proof.**

**MALEO Timestamp** adalah aplikasi kamera Android native (Kotlin + Jetpack Compose + CameraX + Media3 Transformer) yang dirancang untuk dokumentasi foto dan video profesional dengan stempel tanggal, waktu, koordinat GPS opsional, dan watermark yang benar-benar dirender ke hasil media.

## Identitas & Prinsip
- **100% Gratis**: Tanpa langganan, tanpa fitur terkunci, tanpa iklan yang mengganggu.
- **Offline & Privasi Pertama**: Tidak wajib login, tidak mengunggah foto/lokasi ke server, izin GPS & mikrofon bersifat opsional.
- **Catatan Transparansi**: Timestamp berbasis jam perangkat digunakan sebagai dokumentasi praktis dan bukan bukti forensik yang kebal manipulasi.

## Arsitektur Android Studio (`MaleoTimestamp`)
- `app/src/main/java/com/maleo/timestamp/MainActivity.kt` & `MaleoApplication.kt` (Hilt + SplashScreen API, langsung membuka Kamera)
- `core/timestamp/TimestampFormatter.kt` — Format tanggal/waktu sesuai momen tombol shutter ditekan & penamaan `MALEO_YYYYMMDD_HHMMSS.jpg/.mp4`
- `core/location/LocationTracker.kt` — FusedLocationProviderClient + Sensor kompas + Geocoder opsional (tanpa data palsu)
- `core/watermark/WatermarkBitmapRenderer.kt` — Canvas & Bitmap rendering pada background thread (`Dispatchers.Default`) + preservasi EXIF
- `core/media/MediaStoreRepository.kt` — Scoped Storage (`Pictures/MALEO`, `Movies/MALEO`), cek kapasitas ruang, share & delete
- `feature/camera/` — CameraX Preview, ImageCapture, VideoCapture, flash, zoom, timer 3/5/10 detik, grid 3×3, switch lensa
- `feature/video/VideoTimestampProcessor.kt` — Media3 Transformer + `BitmapOverlay` untuk menanamkan timestamp per detik ke MP4 final dengan fallback aman
- `feature/watermark/` — Editor watermark lengkap + **10 template gratis** (Classic, Modern, GPS Pro, Travel, Document, Minimal, Map Stamp, Corporate, Professional, Custom) + impor logo kustom
- `feature/gallery/` & `feature/photo_detail/` — Galeri internal, filter & urutkan, Quick Notes (Room), Before/After, dan ekspor laporan PDF A4 (`PdfReportGenerator.kt`)
- `feature/settings/` — Pengaturan kamera, kualitas JPEG, audio, tema Dark/Light/System, dan privasi
- `app/src/main/res/` — Adaptive icon burung Maleo + lensa kamera + jam (`ic_launcher_foreground.xml`, `ic_launcher_background.xml`, `ic_launcher_monochrome.xml`)

## Build & Pengujian di Android Studio
Lihat [`BUILD_GUIDE.md`](./BUILD_GUIDE.md) untuk perintah lengkap kompilasi Debug APK, Release APK, dan Release AAB.
