package com.voran.webqa;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayInputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

/**
 * REDPOLL en Android: la compilación web de un solo archivo servida desde los assets
 * en un origen https fijo, para que IndexedDB y localStorage sobrevivan a las actualizaciones.
 */
public final class MainActivity extends Activity {
    private static final String ORIGIN = "appassets.androidplatform.net";
    /** Único host externo que la app carga dentro del WebView: fuentes y three.js. */
    private static final String CDN = "cdn.jsdelivr.net";
    private static final int PICK_FILES = 41;
    private static final int CREATE_FILE = 42;

    private WebView web;
    private FrameLayout content;
    private ValueCallback<Uri[]> pendingChooser;
    private String pendingText;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        WebViewAssetLoader.AssetsPathHandler files = new WebViewAssetLoader.AssetsPathHandler(this);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/", path -> files.handle(path.isEmpty() ? "index.html" : path))
            .build();

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0xE5, 0xE8, 0xEC));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setMediaPlaybackRequiresUserGesture(true);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);
        }
        web.addJavascriptInterface(new Bridge(), "RedpollAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (isLocal(url)) {
                    WebResourceResponse resource = loader.shouldInterceptRequest(url);
                    if (resource != null && resource.getData() != null) return resource;
                    String path = url.getPath();
                    if (request.isForMainFrame() && path != null && path.lastIndexOf('.') <= path.lastIndexOf('/')) {
                        return files.handle("index.html");
                    }
                    return missing();
                }
                // Solo https: el CDN de fuentes y 3D, y el servidor de sincronización que configure el usuario.
                if ("https".equals(url.getScheme())) return null;
                return missing();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (isLocal(url)) return false;
                // Los enlaces externos de un sitio en modo prueba se abren fuera de la app.
                String scheme = url.getScheme();
                if ("https".equals(scheme) || "http".equals(scheme) || "mailto".equals(scheme) || "tel".equals(scheme)) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, url)); } catch (ActivityNotFoundException ignored) { }
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingChooser != null) pendingChooser.onReceiveValue(null);
                pendingChooser = callback;
                Intent pick = params.createIntent();
                if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(pick, PICK_FILES);
                } catch (ActivityNotFoundException e) {
                    pendingChooser = null;
                    callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "No hay una app para elegir archivos.", Toast.LENGTH_LONG).show();
                }
                return true;
            }
        });

        content = new FrameLayout(this);
        content.setBackgroundColor(Color.rgb(0xE5, 0xE8, 0xEC));
        content.addView(web, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 30) {
            content.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets safe = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                Insets ime = insets.getInsets(WindowInsets.Type.ime());
                view.setPadding(safe.left, safe.top, safe.right, Math.max(safe.bottom, ime.bottom));
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(content);
        // Fondo claro: iconos oscuros en las barras del sistema para que la hora y la batería se lean.
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) bars.setSystemBarsAppearance(
                WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        } else {
            getWindow().setStatusBarColor(Color.rgb(0xE5, 0xE8, 0xEC));
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }
        if (state != null) web.restoreState(state);
        if (web.getUrl() == null) web.loadUrl("https://" + ORIGIN + "/");
    }

    /** Puente para exportar: el WebView no descarga blobs. */
    private final class Bridge {
        @JavascriptInterface
        public String saveFile(String name, String mime, String text) {
            String safe = name == null ? "redpoll.txt" : name.replaceAll("[\\\\/:*?\"<>|]", "_");
            String type = mime == null || mime.isEmpty() ? "application/octet-stream" : mime;
            if (Build.VERSION.SDK_INT >= 29) {
                try {
                    ContentResolver resolver = getContentResolver();
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safe);
                    values.put(MediaStore.Downloads.MIME_TYPE, type);
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Redpoll");
                    Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) return "error";
                    try (OutputStream out = resolver.openOutputStream(uri)) {
                        if (out == null) return "error";
                        out.write(text.getBytes(StandardCharsets.UTF_8));
                    }
                    return "ok";
                } catch (Exception e) {
                    return "error";
                }
            }
            // Android 6 a 9: el usuario elige dónde guardarlo, sin pedir permisos de almacenamiento.
            runOnUiThread(() -> {
                pendingText = text;
                Intent create = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, safe);
                try { startActivityForResult(create, CREATE_FILE); }
                catch (ActivityNotFoundException e) { pendingText = null; Toast.makeText(MainActivity.this, "No se pudo guardar el archivo.", Toast.LENGTH_LONG).show(); }
            });
            return "pending";
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request == PICK_FILES) {
            if (pendingChooser != null) pendingChooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            pendingChooser = null;
            return;
        }
        if (request == CREATE_FILE) {
            String text = pendingText;
            pendingText = null;
            if (result != RESULT_OK || data == null || data.getData() == null || text == null) return;
            try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
                if (out == null) throw new IllegalStateException();
                out.write(text.getBytes(StandardCharsets.UTF_8));
                Toast.makeText(this, "Archivo guardado.", Toast.LENGTH_SHORT).show();
            } catch (Exception e) {
                Toast.makeText(this, "No se pudo guardar el archivo.", Toast.LENGTH_LONG).show();
            }
            return;
        }
        super.onActivityResult(request, result, data);
    }

    private static boolean isLocal(Uri url) {
        return "https".equals(url.getScheme()) && ORIGIN.equals(url.getHost())
            && (url.getPort() == -1 || url.getPort() == 443);
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    /** Atrás: la web decide primero (cerrar paneles, volver del editor); si no lo usa, sale. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.redpollBack && window.redpollBack()) ? 'yes' : 'no'", handled -> {
            if (!"\"yes\"".equals(handled)) MainActivity.super.onBackPressed();
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        // Guardado inmediato antes de que el sistema pueda cerrar la app en segundo plano.
        web.evaluateJavascript("window.redpollFlush && window.redpollFlush()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        content.removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
