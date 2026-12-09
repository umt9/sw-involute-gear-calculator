package com.umt9.gearcalculator;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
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
    private static final String CSV_STATE = "pendingCsv";
    private static final int CREATE_CSV = 1;
    private static final int MAX_CSV_LENGTH = 16_384;

    private WebView webView;
    private String pendingCsv;

    @Override
    protected void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        if (savedState != null) {
            pendingCsv = savedState.getString(CSV_STATE);
        }

        int background = getColor(R.color.app_background);
        webView = new WebView(this);
        if (usesLegacyAndroid8WebView()) {
            // The original Android 8 renderer can leave a black tile after live theme changes.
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
        webView.addJavascriptInterface(new CsvBridge(), "AndroidGearFiles");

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
        state.putString(CSV_STATE, pendingCsv);
    }

    @Override
    protected void onDestroy() {
        webView.removeJavascriptInterface("AndroidGearFiles");
        ((FrameLayout) webView.getParent()).removeView(webView);
        webView.destroy();
        super.onDestroy();
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
                && uri.getUserInfo() == null && uri.getPort() == -1;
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
                    showMessage("GitHub bağlantısını açacak bir tarayıcı bulunamadı.");
                }
            }
            return true;
        }
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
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

    private void applyTheme(boolean dark) {
        if (isFinishing() || isDestroyed()) {
            return;
        }
        int background = getColor(dark ? R.color.app_dark_background : R.color.app_light_background);
        View container = (View) webView.getParent();
        container.setBackgroundColor(background);
        webView.setBackgroundColor(background);
        getWindow().setStatusBarColor(background);
        getWindow().setNavigationBarColor(background);

        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                int lightBars = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                controller.setSystemBarsAppearance(dark ? 0 : lightBars, lightBars);
            }
        } else {
            View decor = getWindow().getDecorView();
            int lightBars = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            int flags = decor.getSystemUiVisibility();
            decor.setSystemUiVisibility(dark ? flags & ~lightBars : flags | lightBars);
        }
    }

    public final class CsvBridge {
        @JavascriptInterface
        public String systemTheme() {
            int nightMode = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
            return nightMode == Configuration.UI_MODE_NIGHT_YES ? "dark" : "light";
        }

        @JavascriptInterface
        public void setAppTheme(String theme) {
            if ("light".equals(theme) || "dark".equals(theme)) {
                runOnUiThread(() -> applyTheme("dark".equals(theme)));
            }
        }

        @JavascriptInterface
        public void saveCsv(String csv) {
            if (csv != null && csv.length() <= MAX_CSV_LENGTH) {
                runOnUiThread(() -> promptForCsvLocation(csv));
            }
        }
    }

    private void promptForCsvLocation(String csv) {
        if (pendingCsv != null || isFinishing() || isDestroyed()) {
            return;
        }
        pendingCsv = csv;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType("text/csv")
                .putExtra(Intent.EXTRA_TITLE, "disli-cifti.csv");
        try {
            startActivityForResult(intent, CREATE_CSV);
        } catch (ActivityNotFoundException exception) {
            pendingCsv = null;
            showMessage("CSV için dosya seçici açılamadı.");
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != CREATE_CSV) {
            return;
        }
        String csv = pendingCsv;
        pendingCsv = null;
        if (result != RESULT_OK || data == null || data.getData() == null || csv == null) {
            return;
        }
        try (OutputStream output = getContentResolver().openOutputStream(data.getData(), "wt")) {
            if (output == null) {
                throw new IOException("No output stream");
            }
            output.write(csv.getBytes(StandardCharsets.UTF_8));
        } catch (IOException | SecurityException exception) {
            showMessage("CSV dosyası kaydedilemedi.");
            return;
        }
        showMessage("CSV dosyası kaydedildi.");
    }

    private void showMessage(String message) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }
}
