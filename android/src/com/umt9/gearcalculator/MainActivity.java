package com.umt9.gearcalculator;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME_URL = "https://" + HOST + "/index.html";
    private static final String SOURCE_URL = "https://github.com/umt9/sw-involute-gear-calculator";
    private static final String EXPORT_STATE = "pendingExport";
    private static final int CREATE_EXPORT = 1;
    private static final int MAX_EXPORT_LENGTH = 16_384;

    private static final int OPEN_PROJECT = 2;
    private ValueCallback<Uri[]> pendingImport;
    private WebView webView;
    private String pendingExport;

    @Override
    protected void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        if (savedState != null) {
            pendingExport = savedState.getString(EXPORT_STATE);
        }

        int background = getColor(R.color.app_background);
        webView = new WebView(this);
        if (usesLegacyAndroid8WebView()) {
            // WebView 69 on API 26 can leave opaque black tiles over the drawing.
            webView.setLayerType(View.LAYER_TYPE_SOFTWARE, null);
        }
        webView.setBackgroundColor(background);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        webView.setWebViewClient(new LocalPageClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (pendingImport != null || !HOME_URL.equals(Uri.parse(view.getUrl())
                        .buildUpon().fragment(null).build().toString())) return false;
                pendingImport = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(intent, OPEN_PROJECT);
                } catch (ActivityNotFoundException exception) {
                    finishImport(null);
                    showMessage(english ? "Cannot open file picker." : "Dosya seçici açılamadı.");
                }
                return true;
            }
        });
        webView.addJavascriptInterface(new ExportBridge(), "AndroidGearFiles");

        FrameLayout container = new FrameLayout(this);
        container.setBackgroundColor(background);
        container.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        if (Build.VERSION.SDK_INT >= 35) {
            container.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets padding = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(padding.left, padding.top, padding.right, padding.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(container);
        webView.loadUrl(HOME_URL);
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putString(EXPORT_STATE, pendingExport);
    }

    private void finishImport(Uri uri) {
        ValueCallback<Uri[]> callback = pendingImport;
        pendingImport = null;
        if (callback != null) {
            callback.onReceiveValue(uri != null && "content".equals(uri.getScheme())
                    ? new Uri[]{uri} : null);
        }
    }

    @Override
    protected void onDestroy() {
        finishImport(null);
        webView.removeJavascriptInterface("AndroidGearFiles");
        ((FrameLayout) webView.getParent()).removeView(webView);
        webView.destroy();
        super.onDestroy();
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
                && uri.getUserInfo() == null && uri.getPort() == -1;
    }

    private static boolean usesLegacyAndroid8WebView() {
        if (Build.VERSION.SDK_INT != 26) {
            return false;
        }

        PackageInfo provider = WebView.getCurrentWebViewPackage();
        if (provider == null || provider.versionName == null) {
            return false;
        }
        String version = provider.versionName;
        int separator = version.indexOf('.');
        String majorVersion = separator < 0 ? version : version.substring(0, separator);
        try {
            return Integer.parseInt(majorVersion) <= 69;
        } catch (NumberFormatException ignored) {
            return false;
        }
    }

    private final class LocalPageClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!isLocal(uri) || !"GET".equals(request.getMethod()) || uri.getPath() == null) {
                return notFound();
            }

            String file;
            String mimeType;
            switch (uri.getPath()) {
                case "/":
                case "/index.html":
                    file = "index.html";
                    mimeType = "text/html";
                    break;
                case "/style.css":
                    file = "style.css";
                    mimeType = "text/css";
                    break;
                case "/app.js":
                case "/shell.js":
                case "/theme.js":
                    file = uri.getPath().substring(1);
                    mimeType = "text/javascript";
                    break;
                default:
                    return notFound();
            }

            try {
                return new WebResourceResponse(mimeType, "UTF-8", 200, "OK",
                        Collections.singletonMap("Content-Security-Policy",
                                "default-src 'self'; object-src 'none'; frame-src 'none'; "
                                        + "base-uri 'none'; form-action 'none'"),
                        getAssets().open(file));
            } catch (IOException exception) {
                return notFound();
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String path = uri.getPath();
            if (request.isForMainFrame() && isLocal(uri)
                    && ("/".equals(path) || "/index.html".equals(path))) {
                return false;
            }
            if (request.isForMainFrame() && SOURCE_URL.equals(uri.toString())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException exception) {
                    showMessage(english ? "No browser available." : "GitHub bağlantısını açacak bir tarayıcı bulunamadı.");
                }
            }
            return true;
        }
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private volatile boolean english;

    public final class ExportBridge {
        @JavascriptInterface
        public void setEnglish(boolean enabled) { english = enabled; }

        @JavascriptInterface
        public void saveCsv(String csv) {
            save(csv, "text/csv", "disli-cifti.csv");
        }

        @JavascriptInterface
        public void saveGearJob(String job) {
            save(job, "application/octet-stream", "disli-atolyesi.gearjob");
        }

        private void save(String contents, String mimeType, String filename) {
            if (contents != null && contents.length() <= MAX_EXPORT_LENGTH) {
                runOnUiThread(() -> promptForLocation(contents, mimeType, filename));
            }
        }
    }

    private void promptForLocation(String contents, String mimeType, String filename) {
        if (pendingExport != null || isFinishing() || isDestroyed()) {
            return;
        }
        pendingExport = contents;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(mimeType)
                .putExtra(Intent.EXTRA_TITLE, filename);
        try {
            startActivityForResult(intent, CREATE_EXPORT);
        } catch (ActivityNotFoundException exception) {
            pendingExport = null;
            showMessage(english ? "Cannot open file picker." : "Dosya seçici açılamadı.");
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == OPEN_PROJECT) {
            finishImport(result == RESULT_OK && data != null ? data.getData() : null);
            return;
        }
        if (request != CREATE_EXPORT) {
            return;
        }
        String contents = pendingExport;
        pendingExport = null;
        if (result != RESULT_OK || data == null || data.getData() == null || contents == null) {
            return;
        }
        try (OutputStream output = getContentResolver().openOutputStream(data.getData(), "wt")) {
            if (output == null) {
                throw new IOException("No output stream");
            }
            output.write(contents.getBytes(StandardCharsets.UTF_8));
        } catch (IOException | SecurityException exception) {
            showMessage(english ? "File save failed." : "Dosya kaydedilemedi.");
            return;
        }
        showMessage(english ? "File saved." : "Dosya kaydedildi.");
    }

    private void showMessage(String message) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }
}
