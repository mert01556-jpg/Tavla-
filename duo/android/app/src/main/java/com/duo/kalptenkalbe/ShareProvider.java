package com.duo.kalptenkalbe;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Yalnızca iki dosyayı paylaşır: uygulamanın kendi APK'sı ve önbellekteki paylaşım resmi (paylas.png; JPEG ise paylas.jpg adıyla gider). */
public class ShareProvider extends ContentProvider {
    static final String AUTH = "com.duo.kalptenkalbe.share";
    private File file(Uri u) { return "DUO-Kalpten-Kalbe.apk".equals(u.getLastPathSegment()) ? new File(getContext().getApplicationInfo().sourceDir) : new File(getContext().getCacheDir(), "paylas.png"); }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { String n = String.valueOf(u.getLastPathSegment()); return n.endsWith(".apk") ? "application/vnd.android.package-archive" : n.endsWith(".jpg") ? "image/jpeg" : "image/png"; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        String[] cols = p != null ? p : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(cols, 1); Object[] row = new Object[cols.length];
        for (int i = 0; i < cols.length; i++) row[i] = OpenableColumns.DISPLAY_NAME.equals(cols[i]) ? u.getLastPathSegment() : OpenableColumns.SIZE.equals(cols[i]) ? (Object) file(u).length() : null;
        c.addRow(row); return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
