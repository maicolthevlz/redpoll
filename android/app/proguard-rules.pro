# El editor llama a RedpollAndroid.saveFile desde JavaScript: R8 no debe renombrar ni quitar
# los métodos anotados con @JavascriptInterface.
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
