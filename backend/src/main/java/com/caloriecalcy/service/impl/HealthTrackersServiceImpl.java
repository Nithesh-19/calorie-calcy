package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.SleepLogDTO;
import com.caloriecalcy.dto.StepLogDTO;
import com.caloriecalcy.dto.WaterLogDTO;
import com.caloriecalcy.entity.*;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.*;
import com.caloriecalcy.service.HealthTrackersService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class HealthTrackersServiceImpl implements HealthTrackersService {

    private final WaterLogRepository waterLogRepository;
    private final SleepLogRepository sleepLogRepository;
    private final StepLogRepository stepLogRepository;
    private final UserProfileRepository userProfileRepository;
    private final UserRepository userRepository;

    private User getAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("User not authenticated");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    // --- Water ---
    @Override
    @Transactional
    public WaterLogDTO logWater(WaterLogDTO dto) {
        User user = getAuthenticatedUser();
        LocalDate date = (dto.getLogDate() != null) ? dto.getLogDate() : LocalDate.now();
        LocalTime time = (dto.getLogTime() != null) ? dto.getLogTime() : LocalTime.now();

        WaterLog log = WaterLog.builder()
                .user(user)
                .amountMl(dto.getAmountMl())
                .logDate(date)
                .logTime(time)
                .build();

        WaterLog saved = waterLogRepository.save(log);
        return mapToWaterDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WaterLogDTO> getWaterLogs(LocalDate date) {
        User user = getAuthenticatedUser();
        LocalDate target = (date != null) ? date : LocalDate.now();
        return waterLogRepository.findByUserAndLogDateOrderByLogTimeAsc(user, target).stream()
                .map(this::mapToWaterDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getWaterSummary(LocalDate date) {
        User user = getAuthenticatedUser();
        LocalDate target = (date != null) ? date : LocalDate.now();
        Integer totalMl = waterLogRepository.getTotalWaterForDate(user.getId(), target);
        int consumed = (totalMl != null) ? totalMl : 0;

        UserProfile profile = userProfileRepository.findByUser(user).orElse(null);
        double targetMl = (profile != null && profile.getDailyWaterTarget() != null)
                ? profile.getDailyWaterTarget() * 1000.0 : 2500.0;

        Map<String, Object> res = new HashMap<>();
        res.put("totalConsumedMl", consumed);
        res.put("targetMl", targetMl);
        res.put("percentage", Math.min(100.0, Math.round((consumed / targetMl) * 100.0)));
        res.put("remainingMl", Math.max(0.0, targetMl - consumed));
        return res;
    }

    // --- Sleep ---
    @Override
    @Transactional
    public SleepLogDTO logSleep(SleepLogDTO dto) {
        User user = getAuthenticatedUser();
        LocalDate date = (dto.getLogDate() != null) ? dto.getLogDate() : LocalDate.now();

        SleepLog log = sleepLogRepository.findByUserAndLogDate(user, date)
                .orElseGet(() -> SleepLog.builder().user(user).logDate(date).build());

        log.setSleepTime(dto.getSleepTime());
        log.setWakeTime(dto.getWakeTime());
        log.setDurationMinutes(dto.getDurationMinutes());
        log.setQualityScore(dto.getQualityScore() != null ? dto.getQualityScore() : 7);
        log.setNotes(dto.getNotes());

        return mapToSleepDTO(sleepLogRepository.save(log));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SleepLogDTO> getSleepHistory(LocalDate startDate, LocalDate endDate) {
        User user = getAuthenticatedUser();
        LocalDate start = (startDate != null) ? startDate : LocalDate.now().minusDays(14);
        LocalDate end = (endDate != null) ? endDate : LocalDate.now();
        return sleepLogRepository.findByUserIdAndLogDateBetweenOrderByLogDateAsc(user.getId(), start, end).stream()
                .map(this::mapToSleepDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public SleepLogDTO getTodaySleep(LocalDate date) {
        User user = getAuthenticatedUser();
        LocalDate target = (date != null) ? date : LocalDate.now();
        return sleepLogRepository.findByUserAndLogDate(user, target)
                .map(this::mapToSleepDTO)
                .orElse(null);
    }

    // --- Steps ---
    @Override
    @Transactional
    public StepLogDTO logSteps(StepLogDTO dto) {
        User user = getAuthenticatedUser();
        LocalDate date = (dto.getLogDate() != null) ? dto.getLogDate() : LocalDate.now();

        StepLog log = stepLogRepository.findByUserAndLogDate(user, date)
                .orElseGet(() -> StepLog.builder().user(user).logDate(date).build());

        log.setStepCount(dto.getStepCount());

        // Approx: 1 step ~ 0.000762 km, 1 step ~ 0.04 calories
        double distance = Math.round((dto.getStepCount() * 0.000762) * 100.0) / 100.0;
        double calories = Math.round((dto.getStepCount() * 0.04) * 10.0) / 10.0;

        log.setDistanceKm(dto.getDistanceKm() != null ? dto.getDistanceKm() : distance);
        log.setCaloriesBurned(dto.getCaloriesBurned() != null ? dto.getCaloriesBurned() : calories);

        return mapToStepDTO(stepLogRepository.save(log));
    }

    @Override
    @Transactional(readOnly = true)
    public List<StepLogDTO> getStepHistory(LocalDate startDate, LocalDate endDate) {
        User user = getAuthenticatedUser();
        LocalDate start = (startDate != null) ? startDate : LocalDate.now().minusDays(14);
        LocalDate end = (endDate != null) ? endDate : LocalDate.now();
        return stepLogRepository.findByUserIdAndLogDateBetweenOrderByLogDateAsc(user.getId(), start, end).stream()
                .map(this::mapToStepDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public StepLogDTO getTodaySteps(LocalDate date) {
        User user = getAuthenticatedUser();
        LocalDate target = (date != null) ? date : LocalDate.now();
        return stepLogRepository.findByUserAndLogDate(user, target)
                .map(this::mapToStepDTO)
                .orElse(null);
    }

    private WaterLogDTO mapToWaterDTO(WaterLog log) {
        return WaterLogDTO.builder()
                .id(log.getId())
                .amountMl(log.getAmountMl())
                .logDate(log.getLogDate())
                .logTime(log.getLogTime())
                .build();
    }

    private SleepLogDTO mapToSleepDTO(SleepLog log) {
        return SleepLogDTO.builder()
                .id(log.getId())
                .sleepTime(log.getSleepTime())
                .wakeTime(log.getWakeTime())
                .durationMinutes(log.getDurationMinutes())
                .qualityScore(log.getQualityScore())
                .notes(log.getNotes())
                .logDate(log.getLogDate())
                .build();
    }

    private StepLogDTO mapToStepDTO(StepLog log) {
        return StepLogDTO.builder()
                .id(log.getId())
                .stepCount(log.getStepCount())
                .distanceKm(log.getDistanceKm())
                .caloriesBurned(log.getCaloriesBurned())
                .logDate(log.getLogDate())
                .build();
    }
}
