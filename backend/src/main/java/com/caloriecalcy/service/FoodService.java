package com.caloriecalcy.service;

import com.caloriecalcy.dto.FoodEntryDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface FoodService {
    List<FoodEntryDTO> getEntriesForDate(LocalDate date);
    FoodEntryDTO addEntry(FoodEntryDTO entryDTO);
    FoodEntryDTO updateEntry(Long id, FoodEntryDTO entryDTO);
    void deleteEntry(Long id);
    FoodEntryDTO toggleFavorite(Long id);
    List<FoodEntryDTO> getFavorites();
    List<Map<String, Object>> searchFoods(String query);
}
