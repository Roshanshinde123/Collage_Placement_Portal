package com.example.student.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.expression.spel.ast.BooleanLiteral;

import java.time.LocalDateTime;

@Entity
@Table(name="student_resume")
@Getter
@Setter
@NoArgsConstructor
public class StudentResume {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name="student_id",nullable = false)
    private Student student;

    @Column(name = "original_file_name",nullable = false)
    private String originalFileName;

    @Column(name = "gridsfs_file_id",nullable = false,unique = true)
    private String gridFsFileId;

    @Column(name = "content_type",nullable = false)
    private String contentType;

    @Column(name = "file_size",nullable = false)
    private Long fileSize;


    @Column(name = "uploaded_at",nullable = false)
    private LocalDateTime uploadedAt;

    @Column(name="is_active",nullable = false)
    private Boolean active=true;


}
