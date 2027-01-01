package com.campusorbit.campusorbit_backend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.campusorbit.campusorbit_backend.dto.LoginRequest;
import com.campusorbit.campusorbit_backend.dto.ProfileUpdateRequest;
import com.campusorbit.campusorbit_backend.dto.RegisterRequest;
import com.campusorbit.campusorbit_backend.dto.StudentResponse;
import com.campusorbit.campusorbit_backend.entity.Admin;
import com.campusorbit.campusorbit_backend.entity.Student;
import com.campusorbit.campusorbit_backend.repository.AdminRepository;
import com.campusorbit.campusorbit_backend.repository.StudentRepository;
import com.campusorbit.campusorbit_backend.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthController {

    private final AuthService authService;
    private final StudentRepository studentRepository;
    private final AdminRepository adminRepository;
    private final AuthenticationManager authenticationManager;

    private final HttpSessionSecurityContextRepository securityContextRepository =
            new HttpSessionSecurityContextRepository();

    public AuthController(
            AuthService authService,
            StudentRepository studentRepository,
            AdminRepository adminRepository,
            AuthenticationManager authenticationManager) {

        this.authService = authService;
        this.studentRepository = studentRepository;
        this.adminRepository = adminRepository;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequest request) {

        try {

            Student student = authService.registerStudent(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new StudentResponse(student));

        } catch (RuntimeException exception) {

            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", exception.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        try {

            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    request.getEmail().trim().toLowerCase(),
                                    request.getPassword()
                            )
                    );

            SecurityContext context =
                    SecurityContextHolder.createEmptyContext();

            context.setAuthentication(authentication);

            SecurityContextHolder.setContext(context);

            securityContextRepository.saveContext(
                    context, httpRequest, httpResponse
            );

            Admin admin = adminRepository
                    .findByEmail(authentication.getName())
                    .orElse(null);

            if (admin != null) {
                return ResponseEntity.ok(adminResponse(admin));
            }

            Student student = studentRepository
                    .findByEmail(authentication.getName())
                    .orElseThrow();

            return ResponseEntity.ok(studentResponse(student));

        } catch (org.springframework.security.core.AuthenticationException exception) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password"));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Admin admin = adminRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        if (admin != null) {
            return ResponseEntity.ok(adminResponse(admin));
        }

        Student student = studentRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        if (student == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(studentResponse(student));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @Valid @RequestBody ProfileUpdateRequest request,
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (adminRepository.existsByEmail(authentication.getName())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message",
                            "Authority profile update is not available here"
                    ));
        }

        Student updatedStudent = authService.updateProfile(
                authentication.getName(),
                request
        );

        return ResponseEntity.ok(studentResponse(updatedStudent));
    }

    private Map<String, Object> studentResponse(Student student) {

        Map<String, Object> response = new HashMap<>();

        response.put("id", student.getId());
        response.put("name", student.getName());
        response.put("email", student.getEmail());

        response.put("program", student.getProgram());
        response.put("department", student.getDepartment());
        response.put("year", student.getYear());
        response.put("roll", student.getRoll());

        response.put("role", "STUDENT");

        return response;
    }

    private Map<String, Object> adminResponse(Admin admin) {

        Map<String, Object> response = new HashMap<>();

        response.put("id", admin.getId());
        response.put("name", admin.getName());
        response.put("email", admin.getEmail());
        response.put("designation", admin.getDesignation());
        response.put("adminId", admin.getAdminId());

        String role = admin.getRole();

        if (role == null || role.isBlank()) {
            role = "ADMIN";
        }

        response.put("role", role);
        response.put("program", admin.getProgram());
        response.put("department", admin.getDepartment());

        return response;
    }
}