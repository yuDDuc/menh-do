package com.getcapacitor.myapp;

import static org.junit.Assert.*;
import android.content.ClipboardManager;
import android.content.ClipData;
import android.content.Context;
import android.graphics.BitmapFactory;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import com.yudduc.menhdo.MainActivity;
import java.io.InputStream;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class VietnameseInputTest {
    private WebView web;
    private String query(String expression) throws Exception {
        ArrayBlockingQueue<String> done = new ArrayBlockingQueue<>(1);
        web.post(() -> web.evaluateJavascript(expression, done::offer));
        String answer = done.poll(20, TimeUnit.SECONDS);
        assertNotNull("WebView callback timed out", answer);
        return answer;
    }
    private void waitFor(String expression) throws Exception {
        android.util.Log.i("MenhDo", "Checking " + expression);
        long end = SystemClock.elapsedRealtime() + 40000;
        do {
            if ("true".equals(query(expression))) return;
            SystemClock.sleep(200);
        } while (SystemClock.elapsedRealtime() < end);
        fail("Timed out waiting for " + expression + " on " + query("document.body.innerText.slice(0,160)"));
    }

    @Test public void composeNameAndCopyChart() throws Exception {
        try (ActivityScenario<MainActivity> app = ActivityScenario.launch(MainActivity.class)) {
            app.onActivity(a -> { web = a.getBridge().getWebView(); web.requestFocus(); });
            waitFor("!!document.querySelector('input[name=birthName]')");
            query("document.querySelector('input[name=birthName]').focus()");
            waitFor("document.activeElement.name === 'birthName'");
            SystemClock.sleep(500);
            AtomicReference<InputConnection> ref = new AtomicReference<>();
            app.onActivity(a -> ref.set(web.onCreateInputConnection(new EditorInfo())));
            InputConnection input = ref.get();
            assertNotNull("WebView input connection", input);
            Handler handler = input.getHandler();
            if (handler == null) handler = new Handler(Looper.getMainLooper());
            for (String word : new String[]{"Ngu", "Nguyê", "Nguyễn", "Nguyễn Đặng", "Nguyễn Đặng Thị Thuý"}) {
                handler.post(() -> input.setComposingText(word, 1));
                waitFor("document.activeElement.value === '" + word + "'");
            }
            handler.post(() -> input.commitText("Nguyễn Đặng Thị Thúy", 1));
            waitFor("document.activeElement.value === 'Nguyễn Đặng Thị Thúy'");
            query("document.activeElement.blur()");
            waitFor("new FormData(document.querySelector('form.birth')).get('birthName') === 'Nguyễn Đặng Thị Thúy'");
            query("[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Xem lá số mẫu').click()");
            waitFor("document.querySelectorAll('.board [data-cell]').length === 12");
            // Exercise the native Capacitor fallback independently of Web Clipboard availability.
            query("Object.defineProperty(navigator,'clipboard',{value:undefined});[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Copy hình ảnh').click()");
            waitFor("document.body.innerText.includes('Đã sao chép ảnh đã ẩn thông tin')");
            AtomicReference<ClipData> clip = new AtomicReference<>();
            app.onActivity(a -> clip.set(((ClipboardManager)a.getSystemService(Context.CLIPBOARD_SERVICE)).getPrimaryClip()));
            assertNotNull(clip.get());
            assertEquals(1,clip.get().getItemCount());
            assertTrue(clip.get().getDescription().hasMimeType("image/png"));
            assertNull(clip.get().getItemAt(0).getText());
            BitmapFactory.Options opts = new BitmapFactory.Options();
            opts.inJustDecodeBounds = true;
            try (InputStream stream=web.getContext().getContentResolver().openInputStream(clip.get().getItemAt(0).getUri())) {
                BitmapFactory.decodeStream(stream, null, opts);
            }
            assertEquals(2560,opts.outWidth);
            assertEquals(3400,opts.outHeight);
        }
    }
}
