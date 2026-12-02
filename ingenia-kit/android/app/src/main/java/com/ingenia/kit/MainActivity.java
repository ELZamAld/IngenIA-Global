package com.ingenia.kit;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(IngeniaNativePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
