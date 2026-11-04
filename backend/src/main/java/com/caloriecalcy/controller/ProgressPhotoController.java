package com.caloriecalcy.controller;

import com.caloriecalcy.dto.ApiResponse;
import com.caloriecalcy.dto.ProgressPhotoDTO;
import com.caloriecalcy.service.ProgressPhotoService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/progress/photos")
@RequiredArgsConstructor
public class ProgressPhotoController {

    private final ProgressPhotoService photoService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ProgressPhotoDTO>> uploadPhoto(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "photoDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate photoDate,
            @RequestParam(value = "tag", required = false, defaultValue = "PROGRESS") String tag,
            @RequestParam(value = "weightKg", required = false) Double weightKg,
            @RequestParam(value = "notes", required = false) String notes) {

        ProgressPhotoDTO dto = photoService.uploadPhoto(file, photoDate, tag, weightKg, notes);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Progress photo uploaded successfully", dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProgressPhotoDTO>>> getPhotos() {
        return ResponseEntity.ok(ApiResponse.ok(photoService.getUserPhotos()));
    }

    @GetMapping("/{id}/file")
    public ResponseEntity<Resource> getPhotoFile(@PathVariable Long id) {
        Resource resource = photoService.loadPhotoFile(id);
        String contentType = photoService.getPhotoContentType(id);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CACHE_CONTROL, "max-age=86400, private")
                .body(resource);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePhoto(@PathVariable Long id) {
        photoService.deletePhoto(id);
        return ResponseEntity.ok(ApiResponse.ok("Progress photo removed", null));
    }
}
