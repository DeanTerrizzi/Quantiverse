package io.github.quantiverse.app;

import android.os.Bundle;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // BridgeActivity switches from the launch theme to AppTheme.NoActionBar inside onCreate, so
        // edge-to-edge must be enabled afterwards (enabling it earlier installs the launch theme's decor).
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }

    @Override
    public void onResume() {
        super.onResume();
        redrawWebView();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) redrawWebView();
    }

    /**
     * Back from the background, some phones restore the WebView's drawing surface without asking it
     * for a new frame, so the screen stays blank until the next touch. Ask it to draw now, and once
     * more a moment later in case the surface was not ready yet. The page also repaints itself on
     * Capacitor's resume event (src/lib/native.ts).
     */
    private void redrawWebView() {
        WebView webView = bridge != null ? bridge.getWebView() : null;
        if (webView == null) return;
        webView.postInvalidateOnAnimation();
        webView.postDelayed(() -> {
            if (webView.getParent() != null) webView.invalidate();
        }, 300);
    }

    @Override
    public void onDestroy() {
        // Capacitor destroys its WebView only when the window detaches. When Android recreates the
        // activity before that happens (seen right after an install), the old page keeps running in
        // the background against a dead bridge. Destroy it here; Capacitor's later destroy is a no-op.
        WebView webView = bridge != null ? bridge.getWebView() : null;
        super.onDestroy();
        if (webView != null) {
            ViewParent parent = webView.getParent();
            if (parent instanceof ViewGroup) ((ViewGroup) parent).removeView(webView);
            webView.destroy();
        }
    }
}
