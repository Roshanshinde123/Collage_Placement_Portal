
package com.example.student.service;

import com.example.student.dto.response.ResumeUploadResponse;
import com.example.student.entity.Student;
import com.example.student.entity.StudentResume;
import com.example.student.exception.ResourceNotFoundException;
import com.example.student.repository.StudentRepository;
import com.example.student.repository.StudentResumeRepository;

import com.mongodb.client.gridfs.model.GridFSFile;
import org.bson.types.ObjectId;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.example.student.dto.response.ResumeResponse;
import java.util.List;

import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.gridfs.GridFsResource;
import org.springframework.data.mongodb.gridfs.GridFsTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Set;

@Service
public class ResumeService {

    private static final Logger log =
            LoggerFactory.getLogger(ResumeService.class);

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS =
            Set.of("pdf", "doc", "docx");

    private final StudentRepository studentRepository;
    private final StudentResumeRepository resumeRepository;
    private final GridFsTemplate gridFsTemplate;

    public ResumeService(
            StudentRepository studentRepository,
            StudentResumeRepository resumeRepository,
            GridFsTemplate gridFsTemplate) {

        this.studentRepository = studentRepository;
        this.resumeRepository = resumeRepository;
        this.gridFsTemplate = gridFsTemplate;
    }

    public ResumeUploadResponse uploadResume(
            Long studentId,
            MultipartFile file) {

        log.info("Resume upload request received for student ID: {}", studentId);

        validateFile(file);

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> {
                    log.warn("Student not found. Student ID: {}", studentId);
                    return new ResourceNotFoundException(
                            "Student not found with ID: " + studentId);
                });

        String originalFileName = file.getOriginalFilename();
        String contentType = file.getContentType();

        ObjectId gridFsId = null;

        try {
            log.info("Uploading resume file to GridFS for student ID: {}",
                    studentId);

            gridFsId = gridFsTemplate.store(
                    file.getInputStream(),
                    originalFileName,
                    contentType
            );

            log.info("Resume file uploaded to GridFS. File ID: {}", gridFsId);

            StudentResume resume = new StudentResume();

            resume.setStudent(student);
            resume.setOriginalFileName(originalFileName);
            resume.setGridFsFileId(gridFsId.toHexString());
            resume.setContentType(contentType);
            resume.setFileSize(file.getSize());
            resume.setUploadedAt(LocalDateTime.now());
            resume.setActive(true);

            StudentResume savedResume = resumeRepository.save(resume);

            log.info(
                    "Resume metadata saved successfully. Resume ID: {}, Student ID: {}",
                    savedResume.getId(),
                    studentId
            );

            return new ResumeUploadResponse(
                    savedResume.getId(),
                    studentId,
                    savedResume.getOriginalFileName(),
                    savedResume.getContentType(),
                    savedResume.getFileSize(),
                    savedResume.getUploadedAt(),
                    "Resume uploaded successfully"
            );

        } catch (Exception ex) {

            log.error(
                    "Resume upload failed for student ID: {}",
                    studentId,
                    ex
            );

            if (gridFsId != null) {
                try {
                    gridFsTemplate.delete(
                            Query.query(
                                    Criteria.where("_id").is(gridFsId)
                            )
                    );

                    log.info(
                            "Removed uploaded GridFS file after metadata save failure. File ID: {}",
                            gridFsId
                    );

                } catch (Exception cleanupException) {
                    log.error(
                            "Failed to clean up GridFS file. File ID: {}",
                            gridFsId,
                            cleanupException
                    );
                }
            }

            throw new RuntimeException(
                    "Failed to upload resume. Please try again.",
                    ex
            );
        }
    }

    private void validateFile(MultipartFile file) {

        log.debug("Starting resume file validation");

        if (file == null || file.isEmpty()) {
            log.warn("Resume upload rejected: file is empty");
            throw new IllegalArgumentException(
                    "Please select a resume file");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            log.warn("Resume upload rejected: file size exceeds 5 MB");
            throw new IllegalArgumentException(
                    "Resume file size must not exceed 5 MB");
        }

        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null || originalFileName.isBlank()) {
            log.warn("Resume upload rejected: file name is missing");
            throw new IllegalArgumentException(
                    "Resume file name is required");
        }

        String extension = getFileExtension(originalFileName);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            log.warn("Resume upload rejected: unsupported extension");
            throw new IllegalArgumentException(
                    "Only PDF, DOC and DOCX files are allowed");
        }

        String contentType = file.getContentType();

        if (!isAllowedContentType(extension, contentType)) {
            log.warn("Resume upload rejected: invalid content type");
            throw new IllegalArgumentException(
                    "Invalid resume file content type");
        }

        log.debug("Resume file validation completed successfully");
    }

    private String getFileExtension(String fileName) {

        int lastDotIndex = fileName.lastIndexOf('.');

        if (lastDotIndex == -1 || lastDotIndex == fileName.length() - 1) {
            return "";
        }

        return fileName.substring(lastDotIndex + 1)
                .toLowerCase(Locale.ROOT);
    }

    private boolean isAllowedContentType(
            String extension,
            String contentType) {

        if (contentType == null) {
            return false;
        }

        return switch (extension) {
            case "pdf" ->
                    contentType.equals("application/pdf");

            case "doc" ->
                    contentType.equals("application/msword");

            case "docx" ->
                    contentType.equals(
                            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    );

            default -> false;
        };
    }

    public GridFsResource downloadResume(Long studentId, Long resumeId) {

        log.info(
                "Resume download request received. Student ID: {}, Resume ID: {}",
                studentId, resumeId
        );

        StudentResume resume = resumeRepository
                .findByIdAndStudentId(resumeId, studentId)
                .orElseThrow(() -> {
                    log.warn("Resume not found. Resume ID: {}, Student ID: {}",
                            resumeId, studentId);

                    return new ResourceNotFoundException(
                            "Resume not found for this student"
                    );
                });

        if (!Boolean.TRUE.equals(resume.getActive())) {
            log.warn("Inactive resume download rejected. Resume ID: {}", resumeId);

            throw new ResourceNotFoundException(
                    "This resume is no longer active"
            );
        }

        ObjectId fileId;

        try {
            fileId = new ObjectId(resume.getGridFsFileId());
        } catch (IllegalArgumentException ex) {
            log.error("Invalid GridFS file ID for resume ID: {}", resumeId, ex);

            throw new RuntimeException("Invalid stored resume file reference", ex);
        }

        GridFSFile gridFSFile = gridFsTemplate.findOne(
                Query.query(Criteria.where("_id").is(fileId))
        );

        if (gridFSFile == null) {
            log.error("Resume file missing from GridFS. Resume ID: {}", resumeId);

            throw new ResourceNotFoundException(
                    "Resume file not found in storage"
            );
        }

        log.info("Resume file found in GridFS. Resume ID: {}", resumeId);

        GridFsResource resource = gridFsTemplate.getResource(gridFSFile);

        log.info("Resume download prepared successfully. Resume ID: {}", resumeId);

        return resource;
    }

    public void deleteResume(Long studentId, Long resumeId) {

        log.info(
                "Resume delete request received. Student ID: {}, Resume ID: {}",
                studentId, resumeId
        );

        StudentResume resume = resumeRepository
                .findByIdAndStudentId(resumeId, studentId)
                .orElseThrow(() -> {
                    log.warn("Resume not found for deletion. Resume ID: {}",
                            resumeId);

                    return new ResourceNotFoundException(
                            "Resume not found for this student"
                    );
                });

        String gridFsFileId = resume.getGridFsFileId();

        ObjectId fileId;

        try {
            fileId = new ObjectId(gridFsFileId);
        } catch (IllegalArgumentException ex) {
            log.error("Invalid GridFS file ID during deletion. Resume ID: {}",
                    resumeId, ex);

            throw new RuntimeException("Invalid stored resume file reference", ex);
        }

        GridFSFile gridFSFile = gridFsTemplate.findOne(
                Query.query(Criteria.where("_id").is(fileId))
        );

        if (gridFSFile == null) {
            log.warn("GridFS file already missing. Resume ID: {}", resumeId);
        } else {
            gridFsTemplate.delete(
                    Query.query(Criteria.where("_id").is(fileId))
            );

            log.info("Resume file deleted from GridFS. File ID: {}", gridFsFileId);
        }

        resumeRepository.delete(resume);

        log.info(
                "Resume metadata deleted from MySQL. Resume ID: {}, Student ID: {}",
                resumeId, studentId
        );
    }

    public List<ResumeResponse> getAllResumes(Long studentId) {

        log.info("Fetching all resumes for student ID: {}", studentId);

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> {
                    log.warn("Student not found. Student ID: {}", studentId);

                    return new ResourceNotFoundException(
                            "Student not found with ID: " + studentId
                    );
                });

        List<StudentResume> resumes =
                resumeRepository.findByStudentIdOrderByUploadedAtDesc(studentId);

        log.info(
                "Found {} resume records for student ID: {}",
                resumes.size(),
                studentId
        );

        List<ResumeResponse> response = resumes.stream()
                .map(resume -> new ResumeResponse(
                        resume.getId(),
                        resume.getOriginalFileName(),
                        resume.getContentType(),
                        resume.getFileSize(),
                        resume.getUploadedAt(),
                        resume.getActive()
                ))
                .toList();

        log.info("Resume response prepared successfully for student ID: {}",
                studentId);

        return response;
    }



}
