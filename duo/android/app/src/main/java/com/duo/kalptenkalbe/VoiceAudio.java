package com.duo.kalptenkalbe;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import java.util.function.Consumer;

/**
 * Mikrofon açıkken telefonun ses düzeni. Mikrofon açılınca Android "görüşme" kipine geçer: ses kulaklık hoparlörüne (ahizeye) kayabilir ve
 * görüşme ses düzeyine düşer. Burada ses hoparlörde, takılıysa kulaklıkta/Bluetooth'ta tutulur, düzey korunur, telefon çalınca hat susar,
 * mikrofon kapanınca her şey eski hâline döner. Yalnız ana iş parçacığından çağrılır.
 */
final class VoiceAudio {
    private final AudioManager am;
    private final Handler h = new Handler(Looper.getMainLooper());
    /** 'loss' | 'gain' | 'route:speaker|bt|wired' */
    private final Consumer<String> js;
    private boolean on, lost, waiting, sco, savedSpeaker;
    private int savedMode, savedCall = -1, setCall = -1;
    private String route = "";
    private AudioFocusRequest focus;
    private AudioManager.OnModeChangedListener modeL;
    private AudioManager.OnCommunicationDeviceChangedListener devL;
    private int fixes;

    VoiceAudio(Context c, Consumer<String> js) { am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); this.js = js; }

    boolean active() { return on; }

    void set(boolean want) {
        if (am == null || want == on) return;
        if (want) start(); else stop();
    }

    private void start() {
        on = true; lost = waiting = false; h.removeCallbacks(waiter); fixes = 0; route = "";
        savedMode = calling(am.getMode()) ? AudioManager.MODE_NORMAL : am.getMode();
        savedSpeaker = am.isSpeakerphoneOn();
        if (calling(am.getMode()) || !askFocus()) { lose(); return; }
        mode(AudioManager.MODE_IN_COMMUNICATION);
        raiseCall();
        apply();
        // Chromium kendi yönlendirmesini mikrofon akışı kurulurken yapar; son söz bizde kalsın
        h.postDelayed(fix, 350); h.postDelayed(fix, 1300);
        am.registerAudioDeviceCallback(devices, h);
        if (Build.VERSION.SDK_INT >= 31) {
            modeL = m -> { if (!on) return; if (calling(m)) lose(); };
            am.addOnModeChangedListener(h::post, modeL);
            devL = d -> { if (on && !lost && fixes < 12 && d != null && d.getType() == AudioDeviceInfo.TYPE_BUILTIN_EARPIECE) { fixes++; h.postDelayed(fix, 120); } };
            am.addOnCommunicationDeviceChangedListener(h::post, devL);
        } else h.postDelayed(ring, 1500);
    }

    private void stop() {
        boolean call = lost; on = lost = false; h.removeCallbacksAndMessages(null);
        try { am.unregisterAudioDeviceCallback(devices); } catch (Exception ignored) { }
        if (Build.VERSION.SDK_INT >= 31) {
            if (modeL != null) am.removeOnModeChangedListener(modeL);
            if (devL != null) am.removeOnCommunicationDeviceChangedListener(devL);
            if (modeL != null || devL != null) am.clearCommunicationDevice();
            modeL = null; devL = null;
        } else { stopSco(); am.setSpeakerphoneOn(savedSpeaker); }
        // Kullanıcı düzeyi kendisi değiştirmediyse eskisine dön
        if (savedCall >= 0 && am.getStreamVolume(AudioManager.STREAM_VOICE_CALL) == setCall) volume(savedCall);
        savedCall = setCall = -1;
        if (!calling(am.getMode())) mode(savedMode == AudioManager.MODE_IN_COMMUNICATION ? AudioManager.MODE_NORMAL : savedMode);
        if (focus != null) { am.abandonAudioFocusRequest(focus); focus = null; }
        if (call) { waiting = true; h.postDelayed(waiter, 1500); }
    }

    // ---------- yön ----------
    private final Runnable fix = this::apply;
    private final AudioDeviceCallback devices = new AudioDeviceCallback() {
        @Override public void onAudioDevicesAdded(AudioDeviceInfo[] d) { if (on) { h.removeCallbacks(fix); h.postDelayed(fix, 250); } }
        @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] d) { if (on) { h.removeCallbacks(fix); h.postDelayed(fix, 250); } }
    };
    private static int rank(int t) {
        switch (t) {
            case AudioDeviceInfo.TYPE_WIRED_HEADSET: case AudioDeviceInfo.TYPE_WIRED_HEADPHONES: case AudioDeviceInfo.TYPE_USB_HEADSET: return 4;
            case AudioDeviceInfo.TYPE_BLUETOOTH_SCO: case 23 /* TYPE_HEARING_AID */: case 26 /* TYPE_BLE_HEADSET */: return 3;
            case AudioDeviceInfo.TYPE_BUILTIN_SPEAKER: return 2;
            default: return 0;
        }
    }
    private static String name(int t) { int r = rank(t); return r == 4 ? "wired" : r == 3 ? "bt" : "speaker"; }

    /** Takılı kulaklık > Bluetooth > hoparlör. Ahize hiçbir zaman seçilmez. */
    private void apply() {
        if (!on || lost) return;
        int type = AudioDeviceInfo.TYPE_BUILTIN_SPEAKER;
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                AudioDeviceInfo best = null;
                for (AudioDeviceInfo d : am.getAvailableCommunicationDevices()) if (rank(d.getType()) > (best == null ? 0 : rank(best.getType()))) best = d;
                if (best != null) {
                    type = best.getType(); AudioDeviceInfo cur = am.getCommunicationDevice();
                    if (cur == null || cur.getId() != best.getId()) am.setCommunicationDevice(best);
                }
            } else {
                for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) if (rank(d.getType()) > rank(type)) type = d.getType();
                if (rank(type) == 3) { am.setSpeakerphoneOn(false); startSco(); }
                else { stopSco(); am.setSpeakerphoneOn(rank(type) == 2); }
            }
        } catch (Exception ignored) { } // bazı telefonlar yönlendirmeyi reddeder; varsayılan yol kalır
        String r = name(type); if (!r.equals(route)) { route = r; js.accept("route:" + r); }
    }
    private void startSco() { if (sco || !am.isBluetoothScoAvailableOffCall()) return; sco = true; am.startBluetoothSco(); am.setBluetoothScoOn(true); }
    private void stopSco() { if (!sco) return; sco = false; try { am.setBluetoothScoOn(false); am.stopBluetoothSco(); } catch (Exception ignored) { } }

    /** Android 11 ve altında kip dinleyicisi yok; odağı WebView'a kaptırmışsak çalan telefonu buradan anlarız */
    private final Runnable ring = new Runnable() { @Override public void run() { if (!on || lost) return; if (calling(am.getMode())) lose(); else h.postDelayed(this, 1500); } };

    // ---------- düzey ----------
    private void volume(int v) { try { am.setStreamVolume(AudioManager.STREAM_VOICE_CALL, v, 0); } catch (Exception ignored) { } }
    /** Görüşme düzeyi, medya düzeyinden (ve %60'tan) kısık kalmasın */
    private void raiseCall() {
        int max = am.getStreamMaxVolume(AudioManager.STREAM_VOICE_CALL), cur = am.getStreamVolume(AudioManager.STREAM_VOICE_CALL), mm = Math.max(1, am.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        int want = Math.round(max * Math.max(.6f, am.getStreamVolume(AudioManager.STREAM_MUSIC) / (float) mm));
        if (cur < want) { savedCall = cur; volume(want); setCall = am.getStreamVolume(AudioManager.STREAM_VOICE_CALL); }
    }
    /** Ses tuşları: hem partnerin sesi (görüşme) hem oyun (medya) birlikte değişsin */
    void step(int dir) {
        try {
            am.adjustStreamVolume(AudioManager.STREAM_MUSIC, dir, 0);
            am.adjustStreamVolume(AudioManager.STREAM_VOICE_CALL, dir, AudioManager.FLAG_SHOW_UI);
        } catch (Exception ignored) { }
    }

    // ---------- telefon görüşmesi ----------
    private static boolean calling(int mode) { return mode == AudioManager.MODE_IN_CALL || mode == AudioManager.MODE_RINGTONE || mode == 4 /* MODE_CALL_SCREENING */; }
    private void mode(int m) { try { am.setMode(m); } catch (Exception ignored) { } }
    private boolean askFocus() {
        if (focus == null) focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
            .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
            .setAcceptsDelayedFocusGain(false).setOnAudioFocusChangeListener(this::onFocus, h).build();
        return am.requestAudioFocus(focus) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }
    private void onFocus(int f) {
        if (!on) return;
        if (f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) lose();
        // Kalıcı kayıp çoğu zaman uygulamanın kendi sesli notudur (WebView odağı ayrıca ister): görüşme yoksa hat sürer
        else if (f == AudioManager.AUDIOFOCUS_LOSS) if (calling(am.getMode())) lose();
    }
    /** Hattı bırak: JS mikrofonu kapatır, biz yönlendirmeyi çözüp görüşmenin bitmesini bekleriz */
    private void lose() {
        if (lost) return; lost = true; js.accept("loss");
        h.postDelayed(() -> { if (on) stop(); }, 700); // JS yetişemezse de telefon serbest kalsın
    }
    private final Runnable waiter = new Runnable() { @Override public void run() {
        if (!waiting || on) return;
        if (am.getMode() != AudioManager.MODE_NORMAL || !tryFocus()) { h.postDelayed(this, 2000); return; }
        waiting = false; js.accept("gain");
    } };
    private boolean tryFocus() {
        AudioFocusRequest r = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setOnAudioFocusChangeListener(f -> { }, h).build();
        boolean ok = am.requestAudioFocus(r) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED; if (ok) am.abandonAudioFocusRequest(r); return ok;
    }
    /** Etkinlik kapanırken her şeyi bırak */
    void release() { lost = false; if (on) stop(); waiting = false; h.removeCallbacksAndMessages(null); }
}
