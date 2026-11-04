package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.dto.UserProfileDTO;
import com.caloriecalcy.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<ApiResponse<UserProfileDTO>> getProfile() {
        UserProfileDTO profile = profileService.getProfile();
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<UserProfileDTO>> updateProfile(@RequestBody UserProfileDTO profileDTO) {
        UserProfileDTO updated = profileService.updateProfile(profileDTO);
        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully", updated));
    }

    @PostMapping("/onboard")
    public ResponseEntity<ApiResponse<UserProfileDTO>> completeOnboarding(@RequestBody UserProfileDTO profileDTO) {
        UserProfileDTO completed = profileService.completeOnboarding(profileDTO);
        return ResponseEntity.ok(ApiResponse.ok("Onboarding completed successfully", completed));
    }
}
