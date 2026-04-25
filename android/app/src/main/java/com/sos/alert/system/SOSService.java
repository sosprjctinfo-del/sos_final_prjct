package com.sos.alert.system;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.location.Location;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.telephony.SmsManager;
import android.util.Log;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;

import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationCallback;
import com.google.android.gms.location.LocationRequest;
import com.google.android.gms.location.LocationResult;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.location.Priority;
import com.google.android.gms.tasks.OnSuccessListener;

public class SOSService extends Service {
    private static final String TAG = "SOS_Service";
    private static final String CHANNEL_ID = "SOS_NOTIFICATION_CHANNEL";
    private static final int NOTIFICATION_ID = 1;
    
    public static final String PREFS_NAME = "SOS_DATA";
    public static final String KEY_CONTACT = "EMERGENCY_CONTACT_NUMBER";

    private FusedLocationProviderClient fusedLocationClient;
    private ScreenReceiver screenReceiver;

    @Override
    public void onCreate() {
        super.onCreate();
        Log.d(TAG, "Service Created");
        fusedLocationClient = LocationServices.getFusedLocationProviderClient(this);
        
        // Register ScreenReceiver to detect power button presses via screen toggles
        screenReceiver = new ScreenReceiver();
        IntentFilter filter = new IntentFilter();
        filter.addAction(Intent.ACTION_SCREEN_ON);
        filter.addAction(Intent.ACTION_SCREEN_OFF);
        registerReceiver(screenReceiver, filter);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        createNotificationChannel();
        
        Intent notificationIntent = new Intent(this, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(this, 0, notificationIntent,
                PendingIntent.FLAG_IMMUTABLE);

        Notification notification = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setContentTitle("SOS Protection is ACTIVE")
                .setContentText("Monitoring for 5 power button presses...")
                .setSmallIcon(android.R.drawable.ic_dialog_alert)
                .setContentIntent(pendingIntent)
                .setOngoing(true)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .build();

        startForeground(NOTIFICATION_ID, notification);

        if (intent != null) {
            String action = intent.getAction();
            if ("TRIGGER_SOS".equals(action)) {
                vibrate(500);
                showToast("SOS Triggered!");
                performSOS();
            } else if ("VIBRATE_COUNT".equals(action)) {
                vibrate(50);
            }
        }

        return START_STICKY;
    }

    private void performSOS() {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        String contact = prefs.getString(KEY_CONTACT, "");
        
        if (contact.isEmpty()) {
            showToast("ERROR: Emergency Contact not set!");
            return;
        }

        final String sanitizedContact = contact.replaceAll("[^\\d+]", "");
        
        if (ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            executeFinalSOS(sanitizedContact, null);
            return;
        }

        fusedLocationClient.getLastLocation().addOnSuccessListener(new OnSuccessListener<Location>() {
            @Override
            public void onSuccess(Location location) {
                if (location != null) {
                    executeFinalSOS(sanitizedContact, location);
                } else {
                    requestFreshLocation(sanitizedContact);
                }
            }
        });
    }

    private void requestFreshLocation(final String contact) {
        LocationRequest locationRequest = new LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 1000)
                .setMaxUpdates(1)
                .build();

        if (ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
            fusedLocationClient.requestLocationUpdates(locationRequest, new LocationCallback() {
                @Override
                public void onLocationResult(LocationResult locationResult) {
                    Location loc = (locationResult != null) ? locationResult.getLastLocation() : null;
                    executeFinalSOS(contact, loc);
                }
            }, Looper.getMainLooper());
        } else {
            executeFinalSOS(contact, null);
        }
    }

    private void executeFinalSOS(String contact, @Nullable Location location) {
        String message = "SOS EMERGENCY! I need help. ";
        if (location != null) {
            message += "My Location: https://maps.google.com/?q=" + location.getLatitude() + "," + location.getLongitude();
        } else {
            message += "(Location not available)";
        }

        sendSMS(contact, message);
        
        // Initiate Call after a brief delay
        new Handler(Looper.getMainLooper()).postDelayed(() -> makeCall(contact), 2000);
    }

    private void sendSMS(String phoneNumber, String message) {
        try {
            SmsManager smsManager;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                smsManager = this.getSystemService(SmsManager.class);
            } else {
                smsManager = SmsManager.getDefault();
            }
            smsManager.sendTextMessage(phoneNumber, null, message, null, null);
            showToast("SMS Sent to " + phoneNumber);
        } catch (Exception e) {
            Log.e(TAG, "SMS Error: " + e.getMessage());
            showToast("SMS Failed!");
        }
    }

    private void makeCall(String phoneNumber) {
        try {
            if (ActivityCompat.checkSelfPermission(this, Manifest.permission.CALL_PHONE) == PackageManager.PERMISSION_GRANTED) {
                Intent callIntent = new Intent(Intent.ACTION_CALL);
                callIntent.setData(Uri.parse("tel:" + phoneNumber));
                callIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(callIntent);
            }
        } catch (Exception e) {
            Log.e(TAG, "Call Error: " + e.getMessage());
        }
    }

    private void vibrate(long millis) {
        Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
        if (v != null) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                v.vibrate(VibrationEffect.createOneShot(millis, VibrationEffect.DEFAULT_AMPLITUDE));
            } else {
                v.vibrate(millis);
            }
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel serviceChannel = new NotificationChannel(
                    CHANNEL_ID, "SOS System", NotificationManager.IMPORTANCE_HIGH);
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(serviceChannel);
        }
    }

    private void showToast(String msg) {
        new Handler(Looper.getMainLooper()).post(() -> 
            Toast.makeText(getApplicationContext(), msg, Toast.LENGTH_LONG).show());
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        if (screenReceiver != null) {
            unregisterReceiver(screenReceiver);
        }
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) { return null; }
}
