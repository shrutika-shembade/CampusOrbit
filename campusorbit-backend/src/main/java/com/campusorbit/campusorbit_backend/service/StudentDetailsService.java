package com.campusorbit.campusorbit_backend.service;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.campusorbit.campusorbit_backend.entity.Student;
import com.campusorbit.campusorbit_backend.repository.AdminRepository;
import com.campusorbit.campusorbit_backend.repository.StudentRepository;

@Service
public class StudentDetailsService implements UserDetailsService {

    private final StudentRepository studentRepository;
    private final AdminRepository adminRepository;

    public StudentDetailsService(
            StudentRepository studentRepository,
            AdminRepository adminRepository) {

        this.studentRepository = studentRepository;
        this.adminRepository = adminRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        String normalizedEmail = email.trim().toLowerCase();

        // Check Admin, Principal or HOD account
        var admin = adminRepository.findByEmail(normalizedEmail);

        if (admin.isPresent()) {

            String role = admin.get().getRole();

            if (role == null || role.isBlank()) {
                role = "ADMIN";
            }

            return User.withUsername(admin.get().getEmail())
                    .password(admin.get().getPassword())
                    .roles(role)
                    .build();
        }

        // Check Student account
        Student student = studentRepository
                .findByEmail(normalizedEmail)
                .orElseThrow(() ->
                        new UsernameNotFoundException("Account not found"));

        return User.withUsername(student.getEmail())
                .password(student.getPassword())
                .roles("STUDENT")
                .build();
    }
}