package com.mohamedabdelnasser.islamiccalendar;

import android.content.Context;
import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Compass heading (degrees clockwise from true north) read straight from the device sensors. */
@CapacitorPlugin(name = "Compass")
public class CompassPlugin extends Plugin implements SensorEventListener {

    private SensorManager sensorManager;
    private boolean running = false;
    private float declination = 0f;
    private final float[] rotation = new float[9];
    private final float[] orientation = new float[3];
    private final float[] gravity = new float[3];
    private final float[] magnetic = new float[3];
    private boolean hasGravity = false;
    private boolean hasMagnetic = false;
    private long lastSent = 0;

    @Override
    public void load() {
        sensorManager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
    }

    @PluginMethod
    public void start(PluginCall call) {
        Double lat = call.getDouble("lat");
        Double lng = call.getDouble("lng");
        if (lat != null && lng != null) {
            GeomagneticField field = new GeomagneticField(lat.floatValue(), lng.floatValue(), 0f, System.currentTimeMillis());
            declination = field.getDeclination();
        }
        stopSensors();
        boolean available = false;
        if (sensorManager != null) {
            Sensor mag = sensorManager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
            Sensor acc = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
            Sensor rot = sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
            if (mag != null && rot != null) {
                available = sensorManager.registerListener(this, rot, SensorManager.SENSOR_DELAY_GAME);
            }
            if (!available && mag != null && acc != null) {
                boolean a = sensorManager.registerListener(this, acc, SensorManager.SENSOR_DELAY_GAME);
                boolean m = sensorManager.registerListener(this, mag, SensorManager.SENSOR_DELAY_GAME);
                available = a && m;
            }
        }
        running = available;
        JSObject ret = new JSObject();
        ret.put("available", available);
        call.resolve(ret);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopSensors();
        call.resolve();
    }

    private void stopSensors() {
        if (sensorManager != null) sensorManager.unregisterListener(this);
        running = false;
        hasGravity = false;
        hasMagnetic = false;
    }

    @Override
    protected void handleOnPause() {
        if (sensorManager != null) sensorManager.unregisterListener(this);
    }

    @Override
    protected void handleOnDestroy() {
        stopSensors();
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (!running) return;
        int type = event.sensor.getType();
        if (type == Sensor.TYPE_ROTATION_VECTOR) {
            SensorManager.getRotationMatrixFromVector(rotation, event.values);
        } else {
            float alpha = 0.15f;
            if (type == Sensor.TYPE_ACCELEROMETER) {
                for (int i = 0; i < 3; i++) gravity[i] = hasGravity ? gravity[i] + alpha * (event.values[i] - gravity[i]) : event.values[i];
                hasGravity = true;
            } else if (type == Sensor.TYPE_MAGNETIC_FIELD) {
                for (int i = 0; i < 3; i++) magnetic[i] = hasMagnetic ? magnetic[i] + alpha * (event.values[i] - magnetic[i]) : event.values[i];
                hasMagnetic = true;
            }
            if (!hasGravity || !hasMagnetic) return;
            if (!SensorManager.getRotationMatrix(rotation, null, gravity, magnetic)) return;
        }
        long now = System.currentTimeMillis();
        if (now - lastSent < 60) return;
        lastSent = now;
        SensorManager.getOrientation(rotation, orientation);
        double heading = Math.toDegrees(orientation[0]) + declination;
        heading = ((heading % 360) + 360) % 360;
        JSObject data = new JSObject();
        data.put("heading", heading);
        notifyListeners("heading", data);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {}
}
