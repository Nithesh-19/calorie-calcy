package com.caloriecalcy.service;

import com.caloriecalcy.dto.ProgressPhotoDTO;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

public interface ProgressPhotoService {
    ProgressPhotoDTO uploadPhoto(MultipartFile file, LocalDate photoDate, String tag, Double weightKg, String notes);
    List<ProgressPhotoDTO> getUserPhotos();
    void deletePhoto(Long photoId);
    Resource loadPhotoFile(Long photoId);
    String getPhotoContentType(Long photoId);
}
