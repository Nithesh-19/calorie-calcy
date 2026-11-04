package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.BodyMeasurementDTO;
import com.caloriecalcy.dto.WeightHistoryDTO;
import com.caloriecalcy.entity.*;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.ProgressService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ProgressServiceImpl implements ProgressService {

    private final WeightHistoryRepository weightHistoryRepository;
    private final BodyMeasurementRepository measurementRepository;
    private final UserProfileRepository userProfileRepository;
    private final FoodEntryRepository foodEntryRepository;
    private final ActivityLogRepository activityLogRepository;
    private final StepLogRepository stepLogRepository;
    private final WaterLogRepository waterLogRepository;
    private final UserRepository userRepository;

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("User not authenticated");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    @Transactional
    public WeightHistoryDTO logWeight(WeightHistoryDTO dto) {
        User user = getAuthenticatedUser();
        LocalDate date = (dto.getRecordedDate() != null) ? dto.getRecordedDate() : LocalDate.now();

        WeightHistory history = WeightHistory.builder()
                .user(user)
                .weightKg(dto.getWeightKg())
                .bodyFatPercentage(dto.getBodyFatPercentage())
                .recordedDate(date)
                .notes(dto.getNotes())
                .build();

        WeightHistory saved = weightHistoryRepository.save(history);

        // Also update current weight on UserProfile
        userProfileRepository.findByUser(user).ifPresent(p -> {
            p.setCurrentWeightKg(dto.getWeightKg());
            if (dto.getBodyFatPercentage() != null) {
                p.setBodyFatPercentage(dto.getBodyFatPercentage());
            }
            userProfileRepository.save(p);
        });

        return mapToWeightDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WeightHistoryDTO> getWeightHistory() {
        User user = getAuthenticatedUser();
        return weightHistoryRepository.findByUserOrderByRecordedDateAsc(user).stream()
                .map(this::mapToWeightDTO)
                .toList();
    }

    @Override
    @Transactional
    public BodyMeasurementDTO logMeasurement(BodyMeasurementDTO dto) {
        User user = getAuthenticatedUser();
        LocalDate date = (dto.getRecordedDate() != null) ? dto.getRecordedDate() : LocalDate.now();

        BodyMeasurement measurement = BodyMeasurement.builder()
                .user(user)
                .chestCm(dto.getChestCm())
                .waistCm(dto.getWaistCm())
                .hipsCm(dto.getHipsCm())
                .bicepsCm(dto.getBicepsCm())
                .thighsCm(dto.getThighsCm())
                .calvesCm(dto.getCalvesCm())
                .neckCm(dto.getNeckCm())
                .shouldersCm(dto.getShouldersCm())
                .recordedDate(date)
                .notes(dto.getNotes())
                .build();

        return mapToMeasurementDTO(measurementRepository.save(measurement));
    }

    @Override
    @Transactional(readOnly = true)
    public List<BodyMeasurementDTO> getMeasurementHistory() {
        User user = getAuthenticatedUser();
        return measurementRepository.findByUserOrderByRecordedDateDesc(user).stream()
                .map(this::mapToMeasurementDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getAnalytics(int daysRange) {
        User user = getAuthenticatedUser();
        int days = (daysRange == 30 || daysRange == 90) ? daysRange : 7;
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days - 1);

        List<WeightHistory> weights = weightHistoryRepository.findByUserAndRecordedDateBetweenOrderByRecordedDateAsc(user, startDate, endDate);
        List<Map<String, Object>> weightTrend = weights.stream().map(w -> {
            Map<String, Object> m = new HashMap<>();
            m.put("date", w.getRecordedDate().toString());
            m.put("weight", w.getWeightKg());
            m.put("bodyFat", w.getBodyFatPercentage());
            return m;
        }).toList();

        // Daily aggregated points
        List<Map<String, Object>> calorieTrend = new ArrayList<>();
        List<Map<String, Object>> stepTrend = new ArrayList<>();
        List<Map<String, Object>> waterTrend = new ArrayList<>();

        for (int i = 0; i < days; i++) {
            LocalDate d = startDate.plusDays(i);
            String dateStr = d.toString();

            Double cal = foodEntryRepository.getTotalCaloriesForDate(user.getId(), d);
            Double burn = activityLogRepository.getTotalCaloriesBurnedForDate(user.getId(), d);
            Integer steps = stepLogRepository.findByUserAndLogDate(user, d).map(StepLog::getStepCount).orElse(0);
            Integer water = waterLogRepository.getTotalWaterForDate(user.getId(), d);

            Map<String, Object> cMap = new HashMap<>();
            cMap.put("date", dateStr);
            cMap.put("calories", cal != null ? Math.round(cal) : 0);
            cMap.put("burned", burn != null ? Math.round(burn) : 0);
            calorieTrend.add(cMap);

            Map<String, Object> sMap = new HashMap<>();
            sMap.put("date", dateStr);
            sMap.put("steps", steps);
            stepTrend.add(sMap);

            Map<String, Object> wMap = new HashMap<>();
            wMap.put("date", dateStr);
            wMap.put("waterMl", water != null ? water : 0);
            waterTrend.add(wMap);
        }

        UserProfile profile = userProfileRepository.findByUser(user).orElse(null);

        Map<String, Object> result = new HashMap<>();
        result.put("daysRange", days);
        result.put("currentWeight", profile != null ? profile.getCurrentWeightKg() : 0);
        result.put("targetWeight", profile != null ? profile.getTargetWeightKg() : 0);
        result.put("weightTrend", weightTrend);
        result.put("calorieTrend", calorieTrend);
        result.put("stepTrend", stepTrend);
        result.put("waterTrend", waterTrend);

        return result;
    }

    private WeightHistoryDTO mapToWeightDTO(WeightHistory h) {
        return WeightHistoryDTO.builder()
                .id(h.getId())
                .weightKg(h.getWeightKg())
                .bodyFatPercentage(h.getBodyFatPercentage())
                .recordedDate(h.getRecordedDate())
                .notes(h.getNotes())
                .build();
    }

    private BodyMeasurementDTO mapToMeasurementDTO(BodyMeasurement m) {
        return BodyMeasurementDTO.builder()
                .id(m.getId())
                .chestCm(m.getChestCm())
                .waistCm(m.getWaistCm())
                .hipsCm(m.getHipsCm())
                .bicepsCm(m.getBicepsCm())
                .thighsCm(m.getThighsCm())
                .calvesCm(m.getCalvesCm())
                .neckCm(m.getNeckCm())
                .shouldersCm(m.getShouldersCm())
                .recordedDate(m.getRecordedDate())
                .notes(m.getNotes())
                .build();
    }
}
