package com.caloriecalcy.service;

import com.caloriecalcy.dto.DashboardSummaryDTO;

import java.time.LocalDate;

public interface DashboardService {
    DashboardSummaryDTO getDashboardSummary(LocalDate date);
}
