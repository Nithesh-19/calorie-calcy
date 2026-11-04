package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.entity.NotificationPreference;
import com.caloriecalcy.service.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {

    private final SettingsService settingsService;

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<NotificationPreference>> getNotificationPreferences() {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.getNotificationPreferences()));
    }

    @PutMapping("/notifications")
    public ResponseEntity<ApiResponse<NotificationPreference>> updateNotificationPreferences(
            @RequestBody NotificationPreference preference) {
        return ResponseEntity.ok(ApiResponse.ok("Preferences updated", settingsService.updateNotificationPreferences(preference)));
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@RequestBody Map<String, String> body) {
        String currentPassword = body.get("currentPassword");
        String newPassword = body.get("newPassword");
        settingsService.changePassword(currentPassword, newPassword);
        return ResponseEntity.ok(ApiResponse.ok("Password changed successfully", null));
    }

    @GetMapping("/export-data")
    public ResponseEntity<ApiResponse<Map<String, Object>>> exportData() {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.exportUserData()));
    }

    @DeleteMapping("/account")
    public ResponseEntity<ApiResponse<Void>> deleteAccount() {
        settingsService.deleteUserAccount();
        return ResponseEntity.ok(ApiResponse.ok("Account deleted", null));
    }
}
