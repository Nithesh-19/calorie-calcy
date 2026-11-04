package com.caloriecalcy.service;

import com.caloriecalcy.dto.SleepLogDTO;
import com.caloriecalcy.dto.StepLogDTO;
import com.caloriecalcy.dto.WaterLogDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface HealthTrackersService {
    // Water
    WaterLogDTO logWater(WaterLogDTO dto);
    List<WaterLogDTO> getWaterLogs(LocalDate date);
    Map<String, Object> getWaterSummary(LocalDate date);

    // Sleep
    SleepLogDTO logSleep(SleepLogDTO dto);
    List<SleepLogDTO> getSleepHistory(LocalDate startDate, LocalDate endDate);
    SleepLogDTO getTodaySleep(LocalDate date);

    // Steps
    StepLogDTO logSteps(StepLogDTO dto);
    List<StepLogDTO> getStepHistory(LocalDate startDate, LocalDate endDate);
    StepLogDTO getTodaySteps(LocalDate date);
}
