package com.caloriecalcy.service;

import com.caloriecalcy.dto.BodyMeasurementDTO;
import com.caloriecalcy.dto.WeightHistoryDTO;

import java.util.List;
import java.util.Map;

public interface ProgressService {
    WeightHistoryDTO logWeight(WeightHistoryDTO dto);
    List<WeightHistoryDTO> getWeightHistory();
    BodyMeasurementDTO logMeasurement(BodyMeasurementDTO dto);
    List<BodyMeasurementDTO> getMeasurementHistory();
    Map<String, Object> getAnalytics(int daysRange);
}
