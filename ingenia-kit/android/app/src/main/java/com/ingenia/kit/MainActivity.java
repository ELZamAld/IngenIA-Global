package com.ingenia.kit;

import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(IngeniaNativePlugin.class);
        super.onCreate(savedInstanceState);
        applyTextZoom();
    }

    @Override
    public void onResume() {
        super.onResume();
        applyTextZoom(); // por si el usuario cambió el tamaño de letra con la app abierta
    }

    /**
     * Respeta la letra grande del sistema, pero con un tope de +15 %:
     * por encima de eso los textos y lecturas grandes ya no entran en la pantalla.
     */
    private void applyTextZoom() {
        if (bridge == null) return;
        WebView web = bridge.getWebView();
        if (web == null) return;
        float scale = getResources().getConfiguration().fontScale;
        int zoom = Math.round(100 * Math.max(0.85f, Math.min(scale, 1.15f)));
        web.getSettings().setTextZoom(zoom);
    }
}
