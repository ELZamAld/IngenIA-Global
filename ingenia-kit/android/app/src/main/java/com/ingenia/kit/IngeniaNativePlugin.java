package com.ingenia.kit;

import android.content.Context;
import android.content.Intent;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.net.Uri;
import android.view.WindowManager;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Acceso nativo para lo que el WebView no expone:
 * magnetómetro, sensor de luz, flash sin abrir la cámara,
 * mantener la pantalla encendida y compartir archivos.
 */
@CapacitorPlugin(name = "IngeniaNative")
public class IngeniaNativePlugin extends Plugin {

    private SensorManager sensors;
    private final Map<String, SensorEventListener> active = new HashMap<>();

    @Override
    public void load() {
        sensors = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
    }

    private int typeOf(String name) {
        if ("magnetic".equals(name)) return Sensor.TYPE_MAGNETIC_FIELD;
        if ("light".equals(name)) return Sensor.TYPE_LIGHT;
        return -1;
    }

    @PluginMethod
    public void hasSensor(PluginCall call) {
        int t = typeOf(call.getString("type", ""));
        JSObject r = new JSObject();
        r.put("available", t != -1 && sensors != null && sensors.getDefaultSensor(t) != null);
        call.resolve(r);
    }

    @PluginMethod
    public void startSensor(PluginCall call) {
        final String name = call.getString("type", "");
        int t = typeOf(name);
        Sensor s = (t == -1 || sensors == null) ? null : sensors.getDefaultSensor(t);
        if (s == null) { call.reject("Sensor no disponible: " + name); return; }
        stop(name);
        SensorEventListener l = new SensorEventListener() {
            @Override public void onSensorChanged(SensorEvent e) {
                JSObject d = new JSObject();
                d.put("type", name);
                d.put("x", e.values[0]);
                if (e.values.length > 2) { d.put("y", e.values[1]); d.put("z", e.values[2]); }
                d.put("accuracy", e.accuracy);
                notifyListeners("sensor", d);
            }
            @Override public void onAccuracyChanged(Sensor sensor, int accuracy) { }
        };
        sensors.registerListener(l, s, SensorManager.SENSOR_DELAY_GAME);
        active.put(name, l);
        call.resolve();
    }

    @PluginMethod
    public void stopSensor(PluginCall call) {
        stop(call.getString("type", ""));
        call.resolve();
    }

    private void stop(String name) {
        SensorEventListener l = active.remove(name);
        if (l != null && sensors != null) sensors.unregisterListener(l);
    }

    @PluginMethod
    public void torch(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        try {
            CameraManager cm = (CameraManager) getContext().getSystemService(Context.CAMERA_SERVICE);
            for (String id : cm.getCameraIdList()) {
                CameraCharacteristics c = cm.getCameraCharacteristics(id);
                Boolean flash = c.get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
                Integer facing = c.get(CameraCharacteristics.LENS_FACING);
                if (Boolean.TRUE.equals(flash) && facing != null && facing == CameraCharacteristics.LENS_FACING_BACK) {
                    cm.setTorchMode(id, on);
                    call.resolve();
                    return;
                }
            }
            call.reject("Este teléfono no tiene flash");
        } catch (Exception e) {
            call.reject("No se pudo usar el flash: " + e.getMessage());
        }
    }

    @PluginMethod
    public void keepAwake(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }

    @PluginMethod
    public void shareFile(PluginCall call) {
        String name = call.getString("name", "archivo.txt").replaceAll("[^A-Za-z0-9._-]", "_");
        String content = call.getString("content", "");
        String mime = call.getString("mime", "text/plain");
        try {
            File dir = new File(getContext().getCacheDir(), "compartir");
            if (!dir.exists() && !dir.mkdirs()) throw new Exception("sin carpeta temporal");
            File f = new File(dir, name);
            try (FileOutputStream out = new FileOutputStream(f)) { out.write(content.getBytes(StandardCharsets.UTF_8)); }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType(mime);
            send.putExtra(Intent.EXTRA_STREAM, uri);
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent chooser = Intent.createChooser(send, name);
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(chooser);
            call.resolve();
        } catch (Exception e) {
            call.reject("No se pudo compartir: " + e.getMessage());
        }
    }

    @Override
    protected void handleOnDestroy() {
        for (String k : active.keySet().toArray(new String[0])) stop(k);
    }

    @Override
    protected void handleOnPause() {
        // Al salir de la app se apagan los sensores para no gastar batería.
        for (String k : active.keySet().toArray(new String[0])) stop(k);
    }
}
