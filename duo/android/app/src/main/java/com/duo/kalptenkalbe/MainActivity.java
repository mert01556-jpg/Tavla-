package com.duo.kalptenkalbe;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.drawable.Drawable;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.AtomicFile;
import android.util.Base64;
import android.view.Display;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;

/** DUO kabuğu: paketteki web oyununu güvenli bir https kökeninden, tam ekran çalıştırır. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/index.html";
    private static final int REQ_PERM = 11, REQ_FILE = 12;
    private String basla = START; // "#davet" ya da "#hizli" eklenirse açılış ekranı kısa sürer (js/screens/acilis.js)
    private WebView web;
    private FrameLayout root;
    private PermissionRequest pending;
    private ValueCallback<Uri[]> fileCb;
    private VoiceAudio voice;
    private ZilKopru zil;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Window w = getWindow();
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        if (Build.VERSION.SDK_INT >= 30) w.setDecorFitsSystemWindows(false);
        root = new FrameLayout(this);
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, in) -> applyInsets(in));
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        voice = new VoiceAudio(this, m -> { if (web != null) web.evaluateJavascript("window.__duoAudio&&__duoAudio('" + m + "')", null); });
        zil = new ZilKopru(this, k -> { if (web != null) web.evaluateJavascript(k, null); });
        if (b != null) { // Android süreci kapatmış, “son kullanılanlar”dan geri geldik: ilk açılıştaki niyet yine burada durur, o eski daveti yeniden işleme. Yan ekranda kapandıysa istek sistemde yan kalmıştır: menü dik başlar
            if (getRequestedOrientation() != ActivityInfo.SCREEN_ORIENTATION_PORTRAIT) setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT); getIntent().removeExtra("zil"); basla = START + "#hizli";
        } else if (zil.niyet(getIntent())) basla = START + "#davet"; // bildirime dokunularak açıldı
        createWeb();
        kapakKoy();
        if (Build.VERSION.SDK_INT >= 31) getSplashScreen().setOnExitAnimationListener(v -> { // sistem simgesi büyüyerek söner, altından kapak resmi çıkar
            if (v.getIconView() != null) v.getIconView().animate().scaleX(1.35f).scaleY(1.35f).alpha(0f).setDuration(240).start();
            v.animate().alpha(0f).setDuration(300).withEndAction(v::remove).start();
        });
        immersive();
        enYuksekHiz();
        checkWebView();
    }

    private void createWeb() {
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        web.setBackgroundColor(GOK); // boş sayfa beyaz ya da siyah parlamasın; kapak kalkınca geceye döner (zemin)
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(true);
        web.setOnLongClickListener(v -> { int t = web.getHitTestResult().getType(); return t != WebView.HitTestResult.EDIT_TEXT_TYPE; });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        if (Build.VERSION.SDK_INT >= 35) web.setRequestedFrameRate(View.REQUESTED_FRAME_RATE_CATEGORY_HIGH); // değişken hızlı ekranlar (Android 15+) belirtmeyen görünümü 60'ta tutabilir
        web.addJavascriptInterface(new Bridge(), "DuoNative");
        web.addJavascriptInterface(zil, "DuoZil"); // bildirimler
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        sayfaVar = false; web.loadUrl(basla);
    }

    // ---------- açılış kapağı ----------
    private static final long KAPAK_EN_COK = 9000, KAPAK_SAYFASIZ = 45000;
    private static final int GECE = Color.rgb(7, 11, 30), GOK = Color.rgb(69, 50, 127);
    private ImageView kapak; private boolean sayfaVar; private long kapakAt;
    /** Sayfa ilk karesini çizene dek ekranda duran resim: web'deki açılış sahnesinin birebir ilk karesi (css/acilis.css .ac-r ile aynı yerleşim). Siyah ya da boş kare görünmez. */
    private void kapakKoy() {
        if (kapak != null) { kapak.bringToFront(); return; } // sayfa kapak dururken yeniden kurulduysa üstüne çıkmasın
        kapak = new ImageView(this) {
            @Override protected void onSizeChanged(int w, int h, int ow, int oh) {
                super.onSizeChanged(w, h, ow, oh); Drawable d = getDrawable(); if (d == null || w == 0 || h == 0) return;
                float iw = d.getIntrinsicWidth(), ih = d.getIntrinsicHeight(), k = Math.max(w / iw, h / ih); Matrix m = new Matrix(); m.setScale(k, k); m.postTranslate((w - iw * k) / 2f, (float) w / h >= .6f ? (h - ih * k) * .35f : 0); setImageMatrix(m);
            }
        };
        kapak.setScaleType(ImageView.ScaleType.MATRIX);
        kapak.setClickable(true); // altındaki sayfa daha hazır değil: dokunuşlar geçmesin
        try { kapak.setImageResource(R.drawable.kapak); } catch (Throwable t) { kapak.setBackgroundResource(R.drawable.splash); }
        root.addView(kapak, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        zemin(GOK); kapakAt = android.os.SystemClock.uptimeMillis(); final ImageView bu = kapak; root.postDelayed(() -> kapakBak(bu), KAPAK_EN_COK);
    }
    /** Sayfa hiç haber veremezse kapak takılı kalmasın. Ama ağır telefonda sayfa daha ilk karesini çizmediyse altı boştur: erken kalkarsa ekran kararır, o yüzden sayfa görünene dek beklenir */
    private void kapakBak(ImageView bu) {
        if (kapak != bu) return; if (sayfaVar || android.os.SystemClock.uptimeMillis() - kapakAt > KAPAK_SAYFASIZ) kapakKaldir(); else root.postDelayed(() -> kapakBak(bu), 1000);
    }
    /** Pencerenin ve boş sayfanın zemini: açılışta gün batımı moru, sonra gece */
    private void zemin(int c) { root.setBackgroundColor(c); if (web != null) web.setBackgroundColor(c); }
    private void kapakKaldir() {
        final ImageView k = kapak; if (k == null) return; kapak = null; k.setClickable(false);
        k.animate().alpha(0f).setDuration(200).withLayer().withEndAction(() -> { root.removeView(k); k.setImageDrawable(null); if (kapak == null) zemin(GECE); }).start();
    }

    /** Görünüm Chrome 111+ ister (color-mix); eski WebView'da bozuk ekran yerine açıklama göster. */
    private void checkWebView() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        int major = 999;
        try { if (p != null) major = Integer.parseInt(p.versionName.split("\\.")[0]); } catch (Exception ignored) { }
        if (major >= 111) return;
        new AlertDialog.Builder(this).setTitle("Küçük bir güncelleme gerekli")
            .setMessage("Telefonundaki “Android System WebView” sürümü eski (" + major + "). Play Store’dan güncelleyince DUO düzgün çalışır.")
            .setPositiveButton("Play Store’u aç", (d, i) -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + p.packageName))); } catch (Exception ignored) { } })
            .setNegativeButton("Yine de dene", null).show();
    }

    // ---------- tam ekran ve çentik ----------
    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
    private int insetTop, insetBottom, insetLeft, insetRight;
    /** Yan ekran oyunları (js/core/yon.js): iki yana da dönebilen yatay; öbür her yerde dik. renk: dönüş anında görünen zemin, sayfanın örtüsüyle aynı (siyah parlama olmaz) */
    private void ekranYonu(boolean yatay, String renk) {
        try { int c = Color.parseColor(renk); root.setBackgroundColor(c); if (web != null) web.setBackgroundColor(c); } catch (Exception ignored) { }
        WindowManager.LayoutParams p = getWindow().getAttributes(); // sistem eski kareyi döndürmesin: aynı renkteki iki kareyi eritip geçsin
        if (p.rotationAnimation != WindowManager.LayoutParams.ROTATION_ANIMATION_CROSSFADE) { p.rotationAnimation = WindowManager.LayoutParams.ROTATION_ANIMATION_CROSSFADE; getWindow().setAttributes(p); }
        int y = yatay ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT;
        if (getRequestedOrientation() != y) setRequestedOrientation(y);
    }
    /** Dönünce çubuklar geri gelebilir, çentik başka kenara geçer */
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); immersive(); enYuksekHiz(); root.requestApplyInsets(); }
    /** 90/120 Hz ekranda en yüksek hız: çözünürlüğü değiştirmeden en hızlı ekran kipini iste (bazı telefonlar uygulamaları 60'ta tutar). Pil tasarrufunda sistem yine düşürebilir. */
    @SuppressWarnings("deprecation") private void enYuksekHiz() {
        try {
            Display e = getWindowManager().getDefaultDisplay(); Display.Mode simdi = e.getMode(), iyi = simdi;
            for (Display.Mode m : e.getSupportedModes()) if (m.getPhysicalWidth() == simdi.getPhysicalWidth() && m.getPhysicalHeight() == simdi.getPhysicalHeight() && m.getRefreshRate() > iyi.getRefreshRate() + 1 && m.getRefreshRate() < 145) iyi = m;
            WindowManager.LayoutParams p = getWindow().getAttributes(); if (p.preferredDisplayModeId != iyi.getModeId()) { p.preferredDisplayModeId = iyi.getModeId(); getWindow().setAttributes(p); } // çözünürlük ayarı sonradan değişirse eski kipte takılı kalma
            if (Build.VERSION.SDK_INT >= 35) getWindow().setFrameRatePowerSavingsBalanced(false);
        } catch (Exception ignored) { }
    }
    /** Klavyeyi biz yer açarak karşılarız; WebView'a (139+) sıfırlanmış gider, yoksa o da aynı kadar küçülür ve sayfa iki kat daralır */
    private WindowInsets applyInsets(WindowInsets in) {
        int ime = 0; WindowInsets kalan = in;
        if (Build.VERSION.SDK_INT >= 30) {
            android.graphics.Insets cut = in.getInsets(WindowInsets.Type.displayCutout()), k = in.getInsets(WindowInsets.Type.ime());
            insetTop = cut.top; insetBottom = cut.bottom; insetLeft = cut.left; insetRight = cut.right; ime = k.bottom;
            kalan = new WindowInsets.Builder(in).setInsets(WindowInsets.Type.ime(), android.graphics.Insets.NONE).build();
        } else {
            if (Build.VERSION.SDK_INT >= 28 && in.getDisplayCutout() != null) { insetTop = in.getDisplayCutout().getSafeInsetTop(); insetBottom = in.getDisplayCutout().getSafeInsetBottom(); insetLeft = in.getDisplayCutout().getSafeInsetLeft(); insetRight = in.getDisplayCutout().getSafeInsetRight(); }
            // Android 8-10: tam ekranda adjustResize pencereyi küçültmez, klavye yalnız bu boşlukla bildirilir (gezinme çubuğu tek başına sayılmaz)
            int b = in.getSystemWindowInsetBottom(); if (b - in.getStableInsetBottom() > 80 * getResources().getDisplayMetrics().density) { ime = b; kalan = in.replaceSystemWindowInsets(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), 0); }
        }
        root.setPadding(0, 0, 0, ime); // klavye açılınca içerik yukarı sığar
        pushInsets();
        return kalan;
    }
    private void pushInsets() {
        if (web == null) return;
        float d = getResources().getDisplayMetrics().density;
        web.evaluateJavascript("document.documentElement&&(function(s){s.setProperty('--nat-top','" + Math.round(insetTop / d) + "px');s.setProperty('--nat-bottom','" + Math.round(insetBottom / d) + "px');s.setProperty('--nat-left','" + Math.round(insetLeft / d) + "px');s.setProperty('--nat-right','" + Math.round(insetRight / d) + "px')})(document.documentElement.style);window.__duoInset&&__duoInset()", null);
    }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }

    // ---------- yaşam döngüsü ----------
    private boolean front;
    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override protected void onStart() { super.onStart(); front = true; if (web == null) { createWeb(); kapakKoy(); } zil.one(); }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); zil.niyet(i); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); immersive(); }
    // Arkada mikrofon hattı kalmasın (JS de kapatır; bu, donmuş sayfaya karşı ikinci kilit)
    @Override protected void onStop() { super.onStop(); front = false; voiceMode(false); zil.arkaya(); }
    @Override protected void onDestroy() { voice.release(); if (web != null) { root.removeView(web); web.destroy(); web = null; } super.onDestroy(); }
    private void goBack() { if (web != null) web.evaluateJavascript("!!(window.__back&&window.__back())", r -> { if (!"true".equals(r)) finish(); }); }
    @Override public void onBackPressed() { goBack(); }
    private void voiceMode(boolean on) { voice.set(on); setVolumeControlStream(voice.active() ? AudioManager.STREAM_VOICE_CALL : AudioManager.STREAM_MUSIC); }
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        if (voice.active() && (k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_VOLUME_DOWN)) { if (e.getAction() == KeyEvent.ACTION_DOWN) voice.step(k == KeyEvent.KEYCODE_VOLUME_UP ? AudioManager.ADJUST_RAISE : AudioManager.ADJUST_LOWER); return true; }
        return super.dispatchKeyEvent(e);
    }

    // ---------- izinler ve dosya seçimi ----------
    private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
    private void settle() {
        PermissionRequest r = pending; pending = null; if (r == null) return;
        List<String> ok = new ArrayList<>();
        for (String x : r.getResources()) {
            if (x.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE) && has(Manifest.permission.RECORD_AUDIO)) ok.add(x);
            if (x.equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE) && has(Manifest.permission.CAMERA)) ok.add(x);
        }
        if (ok.isEmpty()) r.deny(); else r.grant(ok.toArray(new String[0]));
    }
    private boolean soruluyor; private Runnable sirada; private final Map<String, Boolean> onceReddetti = new HashMap<>();
    /** Sistem aynı anda tek izin penceresi açar, ikinci isteği sessizce boş sonuçla döndürür (mikrofon ile bildirim izni çakışınca “reddedildi” sanılırdı): ikincisi sıraya girer */
    void izinIste(int code, String... p) {
        if (soruluyor) { sirada = () -> izinIste(code, p); return; }
        soruluyor = true; for (String x : p) onceReddetti.put(x, shouldShowRequestPermissionRationale(x)); requestPermissions(p, code);
    }
    /** Sistem artık sormuyor mu? Yalnız daha önce bir kez reddedilmiş izin kalıcı kapanır; pencereyi yanıtsız kapatmak ret değildir, sonra yeniden sorulur */
    boolean kalici(String p, boolean zaten) { return !has(p) && !shouldShowRequestPermissionRationale(p) && (zaten || Boolean.TRUE.equals(onceReddetti.get(p))); }
    @Override public void onRequestPermissionsResult(int code, String[] p, int[] g) {
        soruluyor = false;
        if (code == ZilKopru.IZIN) zil.izinSonucu(p, g);
        if (code == REQ_PERM) {
            for (String x : p) if (Manifest.permission.RECORD_AUDIO.equals(x)) { android.content.SharedPreferences s = getPreferences(MODE_PRIVATE); s.edit().putBoolean("micNo", kalici(x, s.getBoolean("micNo", false))).apply(); } // “ayarlardan aç” diyebilelim
            settle();
        }
        immersive(); Runnable r = sirada; sirada = null; if (r != null) root.post(r);
    }
    @Override protected void onActivityResult(int code, int res, Intent data) {
        super.onActivityResult(code, res, data);
        if (code == REQ_FILE && fileCb != null) { fileCb.onReceiveValue(res == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null); fileCb = null; }
    }

    private class Chrome extends WebChromeClient {
        @Override public void onPermissionRequest(PermissionRequest r) {
            runOnUiThread(() -> {
                if (!HOST.equals(r.getOrigin().getHost())) { r.deny(); return; }
                if (pending != null) pending.deny();
                pending = r; List<String> need = new ArrayList<>();
                for (String x : r.getResources()) {
                    if (x.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE) && !has(Manifest.permission.RECORD_AUDIO)) need.add(Manifest.permission.RECORD_AUDIO);
                    if (x.equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE) && !has(Manifest.permission.CAMERA)) need.add(Manifest.permission.CAMERA);
                }
                if (need.isEmpty()) settle(); else izinIste(REQ_PERM, need.toArray(new String[0]));
            });
        }
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (fileCb != null) fileCb.onReceiveValue(null);
            fileCb = cb;
            try { startActivityForResult(p.createIntent(), REQ_FILE); } catch (Exception e) { fileCb = null; cb.onReceiveValue(null); }
            return true;
        }
    }

    // ---------- paketteki dosyaları sunma ----------
    private static final Map<String, String> MIME = new HashMap<>();
    static { String[] m = {"html", "text/html", "js", "text/javascript", "mjs", "text/javascript", "css", "text/css", "json", "application/json", "webmanifest", "application/manifest+json", "svg", "image/svg+xml", "png", "image/png", "jpg", "image/jpeg", "webp", "image/webp", "woff2", "font/woff2", "mp3", "audio/mpeg", "ogg", "audio/ogg", "glb", "model/gltf-binary", "wasm", "application/wasm", "bin", "application/octet-stream"};
        for (int i = 0; i < m.length; i += 2) MIME.put(m[i], m[i + 1]); }

    private static String text(InputStream in) throws IOException {
        try (InputStream i = in; ByteArrayOutputStream o = new ByteArrayOutputStream()) { byte[] b = new byte[16384]; for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n); return new String(o.toByteArray(), StandardCharsets.UTF_8); }
    }
    /** Kayıt güvencesi (res/raw/yedek.js) sayfanın bütün betiklerinden önce çalışsın */
    private InputStream withBackup(InputStream in) throws IOException {
        String js = text(getResources().openRawResource(R.raw.yedek));
        return new ByteArrayInputStream(text(in).replace("<head>", "<head><script>" + js + "</script>").getBytes(StandardCharsets.UTF_8));
    }
    private AtomicFile backup() { return new AtomicFile(new File(getFilesDir(), "yedek.json")); }

    private class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String path = u.getPath() == null || u.getPath().equals("/") ? "/index.html" : u.getPath();
            Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-cache"); h.put("Access-Control-Allow-Origin", "https://" + HOST);
            try {
                InputStream in = getAssets().open("www" + path);
                if (path.equals("/index.html")) in = withBackup(in);
                String ext = path.substring(path.lastIndexOf('.') + 1).toLowerCase(java.util.Locale.ROOT), mime = MIME.get(ext);
                if (mime == null) mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                if (mime == null) mime = "application/octet-stream";
                boolean text = mime.startsWith("text/") || mime.contains("json") || mime.contains("svg");
                return new WebResourceResponse(mime, text ? "utf-8" : null, 200, "OK", h, in);
            } catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0])); }
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl(); if (HOST.equals(u.getHost())) return false;
            if ("https".equals(u.getScheme()) && q.hasGesture()) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
            return true;
        }
        @Override public void onPageCommitVisible(WebView v, String url) { root.postDelayed(() -> { if (v == web) sayfaVar = true; }, 15000); } // betikler çalışıyorsa sahneHazir bundan çok önce gelir
        @Override public void onPageFinished(WebView v, String url) { pushInsets(); root.requestApplyInsets(); }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // bellek baskısı vb.: çökmek yerine yeniden kur
            voiceMode(false); getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); pending = null; fileCb = null;
            root.removeView(v); v.destroy(); web = null;
            ekranYonu(false, "#070B1E"); // sayfa menüden başlar
            basla = START + "#hizli"; // yeniden kurulan sayfa kısa açılır
            long t = android.os.SystemClock.elapsedRealtime(); cokme = t - sonCokme < 45000 ? cokme + 1 : 1; sonCokme = t;
            if (front && cokme > 3) { yenidenSor(); return true; } // açılır açılmaz çöküyorsa sonsuza dek deneyip telefonu ısıtma
            if (front) { createWeb(); kapakKoy(); } // arkadayken bellek için kapatıldıysa hemen yeniden açıp yine kapattırmayalım: dönünce kurulur
            return true;
        }
    }

    private int cokme; private long sonCokme;
    private void yenidenSor() {
        if (isFinishing() || isDestroyed()) return;
        new AlertDialog.Builder(this).setTitle("DUO açılamadı").setMessage("Telefonun “Android System WebView” parçası arka arkaya durdu. Play Store’dan güncelleyip yeniden dene. Kayıtların yerinde duruyor.").setCancelable(false)
            .setPositiveButton("Yeniden dene", (d, i) -> { cokme = 0; if (web == null && !isDestroyed()) { createWeb(); kapakKoy(); } }).setNegativeButton("Kapat", (d, i) -> finish()).show();
    }

    // ---------- JS köprüsü ----------
    private class Bridge {
        @JavascriptInterface public void vibrate(String json) {
            try {
                JSONArray a = new JSONArray(json); Vibrator vb = (Vibrator) getSystemService(VIBRATOR_SERVICE); if (vb == null || !vb.hasVibrator() || a.length() == 0) return;
                if (a.length() == 1) { vb.vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(2000, a.getLong(0))), VibrationEffect.DEFAULT_AMPLITUDE)); return; }
                long[] t = new long[Math.min(40, a.length()) + 1]; for (int i = 1; i < t.length; i++) t[i] = Math.max(0, Math.min(2000, a.getLong(i - 1)));
                vb.vibrate(VibrationEffect.createWaveform(t, -1));
            } catch (Exception ignored) { }
        }
        /** Açılış sahnesinin ilk karesi çizildi: kapak resmi söner */
        @JavascriptInterface public void sahneHazir() { runOnUiThread(() -> { if (!isDestroyed()) kapakKaldir(); }); }
        @JavascriptInterface public void keepAwake(boolean on) { runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }); }
        /** 'yatay' | 'dik' (js/core/yon.js) */
        @JavascriptInterface public void yon(String y, String renk) { runOnUiThread(() -> { if (!isDestroyed()) ekranYonu("yatay".equals(y), renk); }); }
        /** Mikrofon açık/kapalı: hoparlör ya da kulaklık yönü, ses düzeyi, telefon görüşmesi (VoiceAudio). JS'ye __duoAudio('loss'|'gain'|'route:…') döner. */
        @JavascriptInterface public void voiceMode(boolean on) { runOnUiThread(() -> { if (!isDestroyed()) MainActivity.this.voiceMode(on); }); }
        @JavascriptInterface public String yedekOku() { try { return text(backup().openRead()); } catch (Exception e) { return ""; } }
        @JavascriptInterface public synchronized void yedekYaz(String s) {
            AtomicFile f = backup(); FileOutputStream o = null;
            try { o = f.startWrite(); o.write(s.getBytes(StandardCharsets.UTF_8)); f.finishWrite(o); } catch (Exception e) { if (o != null) f.failWrite(o); }
        }
        /** 'granted' | 'prompt' | 'denied' (denied: sistem penceresi artık açılmıyor) */
        @JavascriptInterface public String micPermission() { return has(Manifest.permission.RECORD_AUDIO) ? "granted" : getPreferences(MODE_PRIVATE).getBoolean("micNo", false) ? "denied" : "prompt"; }
        @JavascriptInterface public void openSettings() { runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null))); } catch (Exception ignored) { } }); }
        @JavascriptInterface public void shareText(String t) { runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "Partnerine gönder"))); }
        @JavascriptInterface public void shareApk() { runOnUiThread(() -> shareFile("DUO-Kalpten-Kalbe.apk", "application/vnd.android.package-archive", "DUO’yu partnerine gönder")); }
        @JavascriptInterface public boolean saveImage(String dataUrl, String name) {
            try {
                byte[] raw = Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), Base64.DEFAULT); String mime = dataUrl.substring(5, dataUrl.indexOf(';'));
                if (Build.VERSION.SDK_INT < 29) { try (OutputStream o = new java.io.FileOutputStream(new java.io.File(getCacheDir(), "paylas.png"))) { o.write(raw); } runOnUiThread(() -> shareFile(mime.equals("image/jpeg") ? "paylas.jpg" : "paylas.png", mime, "Resmi kaydet veya paylaş")); return true; }
                ContentValues cv = new ContentValues(); cv.put(MediaStore.Images.Media.DISPLAY_NAME, name.replaceAll("[^\\w.\\-]", "_")); cv.put(MediaStore.Images.Media.MIME_TYPE, mime); cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/DUO");
                Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv); if (u == null) return false;
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(raw); } return true;
            } catch (Exception e) { return false; }
        }
        @JavascriptInterface public boolean shareImage(String dataUrl, String name) {
            try { try (OutputStream o = new java.io.FileOutputStream(new java.io.File(getCacheDir(), "paylas.png"))) { o.write(Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), Base64.DEFAULT)); }
                String mime = dataUrl.substring(5, dataUrl.indexOf(';')); runOnUiThread(() -> shareFile(mime.equals("image/jpeg") ? "paylas.jpg" : "paylas.png", mime, "Paylaş")); return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public boolean saveFile(String name, String text) {
            if (Build.VERSION.SDK_INT < 29) return false;
            try { ContentValues cv = new ContentValues(); cv.put(MediaStore.Downloads.DISPLAY_NAME, name.replaceAll("[^\\w.\\-]", "_")); cv.put(MediaStore.Downloads.MIME_TYPE, "text/plain");
                Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv); if (u == null) return false;
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(text.getBytes("UTF-8")); } return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public String version() { try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "1"; } }
        @JavascriptInterface public void exit() { runOnUiThread(() -> { // son kayıt diske yazılsın, sonra kapan (sayfa yanıt vermezse bekleme)
            if (web == null) { finishAndRemoveTask(); return; } web.evaluateJavascript("window.__duoYedek&&__duoYedek()", r -> finishAndRemoveTask()); root.postDelayed(MainActivity.this::finishAndRemoveTask, 700);
        }); }
    }
    private void shareFile(String name, String mime, String title) {
        Uri u = Uri.parse("content://" + ShareProvider.AUTH + "/" + name); Intent i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(ClipData.newRawUri(name, u));
        try { startActivity(Intent.createChooser(i, title).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); } catch (Exception ignored) { }
    }
}
