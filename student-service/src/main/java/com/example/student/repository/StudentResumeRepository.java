package com.example.student.repository;

import com.example.student.entity.StudentResume;
import org.springframework.data.jpa.repository.JpaRepository;

import javax.swing.text.html.Option;
import java.util.List;
import java.util.Optional;

public interface StudentResumeRepository extends JpaRepository<StudentResume,Long> {
    List<StudentResume> findByStudentIdOrderByUploadedAtDesc(Long studentId);
    Optional<StudentResume>findByIdAndStudentId(Long id,Long studentId);
    Optional<StudentResume>findByGridFsFileId(String gridFdFileId);


}
