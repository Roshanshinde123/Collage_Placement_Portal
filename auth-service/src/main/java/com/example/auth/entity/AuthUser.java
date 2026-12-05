package com.example.auth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor // generate Constructor without parameters

public class AuthUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false,length = 100)
    private String fullName;

    @Column(nullable = false,unique = true,length = 150)
    private String email;


    @Column(nullable = false,length = 255)
    private String password;

    @ManyToOne(fetch = FetchType.LAZY,optional = false)
    @JoinColumn(name="role_id",nullable = false) //Creates foreign key
    private Role role; //foreign key referencing roles.id to here

    @Column(nullable = false)
    private Boolean enabled=false; //represents whether an account is active or not

    @Column(nullable = false,updatable = false)
    private LocalDateTime createdAt; //Stores time when the account was created

    @Column(nullable = false)
    private LocalDateTime updatedAt;//stores time when user have updated account

    @PrePersist //Imports JPA Annotations ->Allows java class to map relational DB
    protected void onCreate(){
        createdAt=LocalDateTime.now();
        updatedAt=LocalDateTime.now();

    }
    @PreUpdate
    protected void onUpdate(){
        updatedAt = LocalDateTime.now();
    }

}
