# MALEO Timestamp ProGuard / R8 Rules
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keep class com.maleo.timestamp.data.model.** { *; }
-keep class com.maleo.timestamp.domain.model.** { *; }
-dontwarn androidx.media3.**
