
package com.example.student.service;

import com.example.student.dto.CertificationRequest;
import com.example.student.dto.CertificationResponse;
import com.example.student.entity.Certification;
import com.example.student.entity.Student;
import com.example.student.exception.ResourceNotFoundException;
import com.example.student.repository.CertificationRepository;
import com.example.student.repository.StudentRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CertificationService {

    private static final Logger log =
            LoggerFactory.getLogger(CertificationService.class);

    private final CertificationRepository certificationRepository;
    private final StudentRepository studentRepository;

    public CertificationService(
            CertificationRepository certificationRepository,
            StudentRepository studentRepository) {
        this.certificationRepository = certificationRepository;
        this.studentRepository = studentRepository;
    }

    private CertificationResponse convertToResponse(
            Certification certification) {

        CertificationResponse response = new CertificationResponse();

        response.setId(certification.getId());
        response.setStudentId(certification.getStudent().getId());
        response.setTitle(certification.getTitle());
        response.setIssuingOrganization(certification.getIssuingOrganization());
        response.setIssueDate(certification.getIssueDate());
        response.setExpiryDate(certification.getExpiryDate());
        response.setCredentialId(certification.getCredentialId());
        response.setCredentialUrl(certification.getCredentialUrl());

        return response;
    }


    public CertificationResponse addCertification(
            Long studentId, CertificationRequest request) {

        log.info("Adding certification for student ID: {}", studentId);

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> {
                    log.warn("Student not found with ID: {}", studentId);
                    return new ResourceNotFoundException(
                            "Student not found with id: " + studentId);
                });

        Certification certification = new Certification();

        certification.setTitle(request.getTitle());
        certification.setIssuingOrganization(request.getIssuingOrganization());
        certification.setIssueDate(request.getIssueDate());
        certification.setExpiryDate(request.getExpiryDate());
        certification.setCredentialId(request.getCredentialId());
        certification.setCredentialUrl(request.getCredentialUrl());
        certification.setStudent(student);

        Certification saved = certificationRepository.save(certification);

        log.info("Certification created successfully with ID: {}", saved.getId());

        return convertToResponse(saved);
    }

    public List<CertificationResponse> getCertificationsByStudent(
            Long studentId) {

        log.debug("Fetching certifications for student ID: {}", studentId);

        if (!studentRepository.existsById(studentId)) {
            log.warn("Student not found with ID: {}", studentId);
            throw new ResourceNotFoundException(
                    "Student not found with id: " + studentId);
        }

        return certificationRepository.findByStudentId(studentId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CertificationResponse getCertificationById(Long certificationId) {

        log.debug("Fetching certification ID: {}", certificationId);

        Certification certification = findCertification(certificationId);

        return convertToResponse(certification);
    }

    @Transactional
    public CertificationResponse updateCertification(
            Long certificationId, CertificationRequest request) {

        log.info("Updating certification ID: {}", certificationId);

        Certification certification = findCertification(certificationId);

        certification.setTitle(request.getTitle());
        certification.setIssuingOrganization(request.getIssuingOrganization());
        certification.setIssueDate(request.getIssueDate());
        certification.setExpiryDate(request.getExpiryDate());
        certification.setCredentialId(request.getCredentialId());
        certification.setCredentialUrl(request.getCredentialUrl());

        Certification updated = certificationRepository.save(certification);

        log.info("Certification updated successfully: {}", certificationId);

        return convertToResponse(updated);
    }

    public void deleteCertification(Long certificationId) {

        log.info("Deleting certification ID: {}", certificationId);

        Certification certification = findCertification(certificationId);

        certificationRepository.delete(certification);

        log.info("Certification deleted successfully: {}", certificationId);
    }

    private Certification findCertification(Long certificationId) {

        return certificationRepository.findById(certificationId)
                .orElseThrow(() -> {
                    log.warn("Certification not found with ID: {}", certificationId);
                    return new ResourceNotFoundException(
                            "Certification not found with id: " + certificationId);
                });
    }
}
