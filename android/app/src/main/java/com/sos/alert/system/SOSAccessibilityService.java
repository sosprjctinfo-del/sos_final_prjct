package com.sos.alert.system;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.os.Build;
import android.util.Log;
import android.view.KeyEvent;
import android.view.accessibility.AccessibilityEvent;

public class SOSAccessibilityService extends AccessibilityService {
    private static final String TAG = "SOS_Accessibility";
    private int count = 0;
    private long lastPressTime = 0;
    private static final long RESET_INTERVAL = 3000; // 3 seconds

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        // Not used for key events
    }

    @Override
    public void onInterrupt() {
    }

    @Override
    protected boolean onKeyEvent(KeyEvent event) {
        int keyCode = event.getKeyCode();
        
        // Detect Power Button (KEYCODE_POWER) or Volume Buttons as fallback
        if (keyCode == KeyEvent.KEYCODE_POWER || keyCode == KeyEvent.KEYCODE_VOLUME_UP || keyCode == KeyEvent.KEYCODE_VOLUME_DOWN) {
            if (event.getAction() == KeyEvent.ACTION_DOWN) {
                long now = System.currentTimeMillis();
                
                if (now - lastPressTime > RESET_INTERVAL) {
                    count = 0;
                }
                
                count++;
                lastPressTime = now;
                Log.d(TAG, "Key pressed: " + keyCode + " Count: " + count);

                if (count >= 5) {
                    triggerSOS();
                    count = 0;
                }
            }
            // We return false so we don't block the button's normal function
            return false;
        }
        
        return super.onKeyEvent(event);
    }

    private void triggerSOS() {
        Log.d(TAG, "Triggering SOS via Accessibility Service");
        Intent serviceIntent = new Intent(this, SOSService.class);
        serviceIntent.setAction("TRIGGER_SOS");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent);
        } else {
            startService(serviceIntent);
        }
    }
}
