package com.caloriecalcy.service.impl;

import com.caloriecalcy.dto.ProgressPhotoDTO;
import com.caloriecalcy.entity.ProgressPhoto;
import com.caloriecalcy.entity.User;
import com.caloriecalcy.exception.BadRequestException;
import com.caloriecalcy.exception.ResourceNotFoundException;
import com.caloriecalcy.exception.UnauthorizedException;
import com.caloriecalcy.repository.ProgressPhotoRepository;
import com.caloriecalcy.repository.UserRepository;
import com.caloriecalcy.service.ProgressPhotoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProgressPhotoServiceImpl implements ProgressPhotoService {

    private final ProgressPhotoRepository progressPhotoRepository;
    private final UserRepository userRepository;

    private static final String UPLOAD_DIR = "./uploads/progress-photos/";
    private static final List<String> ALLOWED_EXTENSIONS = List.of(".jpg", ".jpeg", ".png", ".webp");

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
    public ProgressPhotoDTO uploadPhoto(MultipartFile file, LocalDate photoDate, String tag, Double weightKg, String notes) {
        User user = getAuthenticatedUser();

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Photo file cannot be empty");
        }

        String originalName = file.getOriginalFilename();
        if (originalName == null) {
            throw new BadRequestException("Invalid file name");
        }

        String ext = "";
        int dotIdx = originalName.lastIndexOf('.');
        if (dotIdx > 0) {
            ext = originalName.substring(dotIdx).toLowerCase();
        }

        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new BadRequestException("Invalid image file format. Allowed: JPG, PNG, WEBP");
        }

        try {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String savedFileName = "user_" + user.getId() + "_" + UUID.randomUUID().toString() + ext;
            Path targetPath = uploadPath.resolve(savedFileName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            String photoTag = (tag != null && !tag.trim().isEmpty()) ? tag.toUpperCase().trim() : "PROGRESS";
            LocalDate date = (photoDate != null) ? photoDate : LocalDate.now();

            ProgressPhoto photo = ProgressPhoto.builder()
                    .user(user)
                    .photoDate(date)
                    .tag(photoTag)
                    .weightKg(weightKg)
                    .fileName(savedFileName)
                    .fileType(file.getContentType())
                    .notes(notes)
                    .build();

            ProgressPhoto saved = progressPhotoRepository.save(photo);
            return mapToDTO(saved);

        } catch (IOException e) {
            log.error("Failed to store progress photo: {}", e.getMessage());
            throw new BadRequestException("Could not upload photo: " + e.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProgressPhotoDTO> getUserPhotos() {
        User user = getAuthenticatedUser();
        return progressPhotoRepository.findByUserOrderByPhotoDateDescCreatedAtDesc(user).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional
    public void deletePhoto(Long photoId) {
        User user = getAuthenticatedUser();
        ProgressPhoto photo = progressPhotoRepository.findByIdAndUser(photoId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Progress photo not found with id: " + photoId));

        // Delete local file
        try {
            Path filePath = Paths.get(UPLOAD_DIR).resolve(photo.getFileName());
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            log.warn("Could not delete physical photo file: {}", e.getMessage());
        }

        progressPhotoRepository.delete(photo);
    }

    @Override
    @Transactional(readOnly = true)
    public Resource loadPhotoFile(Long photoId) {
        User user = getAuthenticatedUser();
        ProgressPhoto photo = progressPhotoRepository.findByIdAndUser(photoId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found"));

        try {
            Path filePath = Paths.get(UPLOAD_DIR).resolve(photo.getFileName());
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new ResourceNotFoundException("Photo file not found on disk");
            }
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("Photo path error");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public String getPhotoContentType(Long photoId) {
        User user = getAuthenticatedUser();
        ProgressPhoto photo = progressPhotoRepository.findByIdAndUser(photoId, user)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found"));
        return photo.getFileType() != null ? photo.getFileType() : "image/jpeg";
    }

    private ProgressPhotoDTO mapToDTO(ProgressPhoto p) {
        return ProgressPhotoDTO.builder()
                .id(p.getId())
                .photoDate(p.getPhotoDate())
                .tag(p.getTag())
                .weightKg(p.getWeightKg())
                .fileName(p.getFileName())
                .fileUrl("/api/progress/photos/" + p.getId() + "/file")
                .notes(p.getNotes())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
