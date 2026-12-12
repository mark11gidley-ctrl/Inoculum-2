# Keep JavaScript interfaces (none used today, but safe if one is added later).
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
