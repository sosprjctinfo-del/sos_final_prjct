package com.sos.alert.system;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Log;

public class ScreenReceiver extends BroadcastReceiver {
    private static int count = 0;
    private static long lastPressTime = 0;
    private static final String TAG = "SOS_ScreenReceiver";
    private static final long RESET_INTERVAL = 3000; // 3 seconds

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if (Intent.ACTION_SCREEN_OFF.equals(action) || Intent.ACTION_SCREEN_ON.equals(action)) {
            long now = System.currentTimeMillis();
            
            if (now - lastPressTime > RESET_INTERVAL) {
                count = 0;
            }
            
            count++;
            lastPressTime = now;
            Log.d(TAG, "Power button toggle detected (" + action + "). Count: " + count);

            // Send feedback vibration via service
            Intent vibrateIntent = new Intent(context, SOSService.class);
            vibrateIntent.setAction("VIBRATE_COUNT");
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(vibrateIntent);
            } else {
                context.startService(vibrateIntent);
            }

            if (count >= 5) {
                Log.d(TAG, "5 presses detected! Triggering SOS.");
                Intent serviceIntent = new Intent(context, SOSService.class);
                serviceIntent.setAction("TRIGGER_SOS");
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    context.startForegroundService(serviceIntent);
                } else {
                    context.startService(serviceIntent);
                }
                count = 0; // Reset
            }
        }
    }
}
