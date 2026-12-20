package com.yudduc.menhdo;

import com.getcapacitor.BridgeActivity;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.net.Uri;
import android.os.Bundle;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle state) {
        registerPlugin(ChartClipboard.class);
        super.onCreate(state);
    }

    @CapacitorPlugin(name = "ChartClipboard")
    public static class ChartClipboard extends Plugin {
        @PluginMethod
        public void copy(PluginCall call) {
            try {
                Context context = getContext();
                File png = new File(context.getCacheDir(), "Menh-Do.png");
                if (!png.isFile()) {
                    call.reject("Missing chart");
                    return;
                }
                Uri uri = FileProvider.getUriForFile(context, context.getPackageName() + ".fileprovider", png);
                ClipboardManager manager = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
                manager.setPrimaryClip(ClipData.newUri(context.getContentResolver(), "Mệnh Đồ", uri));
                call.resolve();
            } catch (RuntimeException e) {
                call.reject("Clipboard unavailable", e);
            }
        }
    }
}
