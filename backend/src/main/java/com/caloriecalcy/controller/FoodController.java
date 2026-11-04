package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.dto.FoodEntryDTO;
import com.caloriecalcy.service.FoodService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class FoodController {

    private final FoodService foodService;

    @GetMapping("/food-entries")
    public ResponseEntity<ApiResponse<List<FoodEntryDTO>>> getEntries(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        List<FoodEntryDTO> entries = foodService.getEntriesForDate(targetDate);
        return ResponseEntity.ok(ApiResponse.ok(entries));
    }

    @PostMapping("/food-entries")
    public ResponseEntity<ApiResponse<FoodEntryDTO>> addEntry(@Valid @RequestBody FoodEntryDTO dto) {
        FoodEntryDTO saved = foodService.addEntry(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Food logged successfully", saved));
    }

    @PutMapping("/food-entries/{id}")
    public ResponseEntity<ApiResponse<FoodEntryDTO>> updateEntry(
            @PathVariable Long id,
            @Valid @RequestBody FoodEntryDTO dto) {
        FoodEntryDTO updated = foodService.updateEntry(id, dto);
        return ResponseEntity.ok(ApiResponse.ok("Food entry updated", updated));
    }

    @DeleteMapping("/food-entries/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEntry(@PathVariable Long id) {
        foodService.deleteEntry(id);
        return ResponseEntity.ok(ApiResponse.ok("Food entry removed", null));
    }

    @PostMapping("/food-entries/{id}/favorite")
    public ResponseEntity<ApiResponse<FoodEntryDTO>> toggleFavorite(@PathVariable Long id) {
        FoodEntryDTO updated = foodService.toggleFavorite(id);
        return ResponseEntity.ok(ApiResponse.ok("Favorite updated", updated));
    }

    @GetMapping("/food-entries/favorites")
    public ResponseEntity<ApiResponse<List<FoodEntryDTO>>> getFavorites() {
        return ResponseEntity.ok(ApiResponse.ok(foodService.getFavorites()));
    }

    @GetMapping("/foods/search")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> searchFoods(
            @RequestParam(required = false, defaultValue = "") String q) {
        return ResponseEntity.ok(ApiResponse.ok(foodService.searchFoods(q)));
    }
}
