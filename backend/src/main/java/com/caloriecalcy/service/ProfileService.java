package com.caloriecalcy.service;

import com.caloriecalcy.dto.UserProfileDTO;

public interface ProfileService {
    UserProfileDTO getProfile();
    UserProfileDTO updateProfile(UserProfileDTO profileDTO);
    UserProfileDTO completeOnboarding(UserProfileDTO profileDTO);
}
