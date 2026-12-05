
package com.example.student.controller;

import com.example.student.dto.response.ResumeResponse;
import com.example.student.dto.response.ResumeUploadResponse;
import com.example.student.service.ResumeService;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/students/{studentId}/resumes")
public class ResumeController {

    private static final Logger log =
            LoggerFactory.getLogger(ResumeController.class);

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ResumeUploadResponse> uploadResume(
            @PathVariable Long studentId,
            @RequestParam("file") MultipartFile file) {

        log.info("Received resume upload request for student ID: {}", studentId);

        ResumeUploadResponse response =
                resumeService.uploadResume(studentId, file);

        log.info("Resume uploaded successfully for student ID: {}", studentId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping("/{resumeId}/download")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable Long studentId,
            @PathVariable Long resumeId) {

        log.info(
                "Received resume download request. Student ID: {}, Resume ID: {}",
                studentId, resumeId
        );

        Resource resource = resumeService.downloadResume(studentId, resumeId);

        String filename = resource.getFilename() != null
                ? resource.getFilename()
                : "resume";

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename(filename)
                                .build()
                                .toString()
                )
                .body(resource);
    }

    @DeleteMapping("/{resumeId}")
    public ResponseEntity<String> deleteResume(
            @PathVariable Long studentId,
            @PathVariable Long resumeId) {

        log.info(
                "Received resume delete request. Student ID: {}, Resume ID: {}",
                studentId, resumeId
        );

        resumeService.deleteResume(studentId, resumeId);

        return ResponseEntity.ok("Resume deleted successfully");
    }

    @GetMapping
    public ResponseEntity<List<ResumeResponse>> getAllResumes(
            @PathVariable Long studentId) {

        log.info("Received request to fetch resumes for student ID: {}",
                studentId);

        List<ResumeResponse> response =
                resumeService.getAllResumes(studentId);

        return ResponseEntity.ok(response);
    }


}
