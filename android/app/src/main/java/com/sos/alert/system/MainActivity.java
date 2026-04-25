package com.sos.alert.system;

import android.Manifest;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.text.InputType;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.BridgeActivity;

import java.util.ArrayList;
import java.util.List;

public class MainActivity extends BridgeActivity {
    private static final int PERMISSION_REQUEST_CODE = 200;
    private static final int OVERLAY_PERMISSION_REQ_CODE = 1234;
    private TextView contactStatus;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        
        contactStatus = findViewById(R.id.contactStatus);
        Button btnSetContact = findViewById(R.id.btnSetContact);
        Button btnSOS = findViewById(R.id.btnSOS);

        btnSetContact.setOnClickListener(v -> showNativeContactDialog());
        btnSOS.setOnClickListener(v -> triggerSOS());

        updateContactStatus();
        checkAndRequestPermissions();
        checkOverlayPermission();
        startSOSService();
    }

    private void updateContactStatus() {
        SharedPreferences prefs = getSharedPreferences(SOSService.PREFS_NAME, MODE_PRIVATE);
        String contact = prefs.getString(SOSService.KEY_CONTACT, "");
        if (contact.isEmpty()) {
            contactStatus.setText("Emergency Contact: NOT SET");
            contactStatus.setTextColor(ContextCompat.getColor(this, android.R.color.holo_red_dark));
        } else {
            contactStatus.setText("Emergency Contact: " + contact);
            contactStatus.setTextColor(ContextCompat.getColor(this, android.R.color.holo_green_dark));
        }
    }

    private void showNativeContactDialog() {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle("Set Emergency Contact");
        
        final EditText input = new EditText(this);
        input.setInputType(InputType.TYPE_CLASS_PHONE);
        input.setHint("e.g. 9876543210");
        
        SharedPreferences prefs = getSharedPreferences(SOSService.PREFS_NAME, MODE_PRIVATE);
        input.setText(prefs.getString(SOSService.KEY_CONTACT, ""));
        
        builder.setView(input);
        builder.setPositiveButton("SAVE", (dialog, which) -> {
            String rawNumber = input.getText().toString().trim();
            // Clean the number
            String cleanNumber = rawNumber.replaceAll("[^\\d+]", "");
            
            if (cleanNumber.length() >= 10) {
                // Ensure +91 if not present and length is 10
                if (cleanNumber.length() == 10) {
                    cleanNumber = "+91" + cleanNumber;
                } else if (!cleanNumber.startsWith("+")) {
                    cleanNumber = "+" + cleanNumber;
                }
                
                SharedPreferences.Editor editor = getSharedPreferences(SOSService.PREFS_NAME, MODE_PRIVATE).edit();
                editor.putString(SOSService.KEY_CONTACT, cleanNumber);
                editor.apply();
                updateContactStatus();
                Toast.makeText(this, "Saved: " + cleanNumber, Toast.LENGTH_SHORT).show();
                startSOSService();
            } else {
                Toast.makeText(this, "Number too short!", Toast.LENGTH_LONG).show();
            }
        });
        builder.setNegativeButton("Cancel", null);
        builder.show();
    }

    private void triggerSOS() {
        Intent serviceIntent = new Intent(this, SOSService.class);
        serviceIntent.setAction("TRIGGER_SOS");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent);
        } else {
            startService(serviceIntent);
        }
    }

    private void checkAndRequestPermissions() {
        List<String> listPermissionsNeeded = new ArrayList<>();
        listPermissionsNeeded.add(Manifest.permission.SEND_SMS);
        listPermissionsNeeded.add(Manifest.permission.CALL_PHONE);
        listPermissionsNeeded.add(Manifest.permission.ACCESS_FINE_LOCATION);
        listPermissionsNeeded.add(Manifest.permission.VIBRATE);
        
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            listPermissionsNeeded.add(Manifest.permission.POST_NOTIFICATIONS);
        }

        List<String> listPermissionsToRequest = new ArrayList<>();
        for (String perm : listPermissionsNeeded) {
            if (ContextCompat.checkSelfPermission(this, perm) != PackageManager.PERMISSION_GRANTED) {
                listPermissionsToRequest.add(perm);
            }
        }

        if (!listPermissionsToRequest.isEmpty()) {
            ActivityCompat.requestPermissions(this, listPermissionsToRequest.toArray(new String[0]), PERMISSION_REQUEST_CODE);
        } else {
            requestBackgroundLocation();
        }
    }

    private void checkOverlayPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            if (!Settings.canDrawOverlays(this)) {
                new AlertDialog.Builder(this)
                    .setTitle("Permission Required")
                    .setMessage("To start emergency calls in the background, please enable 'Display over other apps' in the next screen.")
                    .setPositiveButton("Go to Settings", (dialog, which) -> {
                        Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                                Uri.parse("package:" + getPackageName()));
                        startActivityForResult(intent, OVERLAY_PERMISSION_REQ_CODE);
                    })
                    .setCancelable(false)
                    .show();
            }
        }
    }

    private void requestBackgroundLocation() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_BACKGROUND_LOCATION) != PackageManager.PERMISSION_GRANTED) {
                new AlertDialog.Builder(this)
                    .setTitle("Background Location Permission")
                    .setMessage("This app needs 'Allow all the time' location access to trigger SOS when the app is closed.")
                    .setPositiveButton("Grant", (dialog, which) -> {
                        ActivityCompat.requestPermissions(MainActivity.this, new String[]{Manifest.permission.ACCESS_BACKGROUND_LOCATION}, 101);
                    })
                    .setNegativeButton("Deny", null)
                    .show();
            }
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == PERMISSION_REQUEST_CODE) {
            boolean granted = true;
            for (int result : grantResults) {
                if (result != PackageManager.PERMISSION_GRANTED) {
                    granted = false;
                    break;
                }
            }
            if (granted) requestBackgroundLocation();
        }
    }

    private void startSOSService() {
        Intent serviceIntent = new Intent(this, SOSService.class);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent);
        } else {
            startService(serviceIntent);
        }
    }
}
