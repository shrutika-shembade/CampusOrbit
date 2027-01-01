package com.campusorbit.campusorbit_backend.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.campusorbit.campusorbit_backend.dto.ProfileUpdateRequest;
import com.campusorbit.campusorbit_backend.dto.RegisterRequest;
import com.campusorbit.campusorbit_backend.entity.Student;
import com.campusorbit.campusorbit_backend.repository.StudentRepository;

@Service
public class AuthService {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder) {

        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Student registerStudent(RegisterRequest request) {

        if (studentRepository.existsByEmail(
                request.getEmail().trim().toLowerCase())) {

            throw new RuntimeException("Email is already registered!");
        }

        String encodedPassword =
                passwordEncoder.encode(request.getPassword());

        Student student = new Student();

        student.setName(request.getName());
        student.setEmail(
                request.getEmail().trim().toLowerCase()
        );
        student.setPassword(encodedPassword);

        student.setProgram(request.getProgram());
        student.setDepartment(request.getDepartment());
        student.setYear(request.getYear());
        student.setRoll(request.getRoll());

        return studentRepository.save(student);
    }

    public Student updateProfile(
            String email,
            ProfileUpdateRequest request) {

        Student student = studentRepository.findByEmail(email)
                .orElseThrow(
                        () -> new RuntimeException("Student not found")
                );

        student.setName(request.getName());
        student.setProgram(request.getProgram());
        student.setDepartment(request.getDepartment());
        student.setYear(request.getYear());
        student.setRoll(request.getRoll());

        return studentRepository.save(student);
    }
}