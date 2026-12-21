# MALEO Timestamp ProGuard / R8 Optimization Rules
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keep class com.maleo.timestamp.data.model.** { *; }
-keep class com.maleo.timestamp.domain.model.** { *; }
-dontwarn androidx.media3.**
-dontwarn com.google.errorprone.**

# Strip verbose debug logs in release builds to shrink APK further
-assumenosideeffects class android.util.Log {
    public static int v(...);
    public static int d(...);
    public static int i(...);
}
