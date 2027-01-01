package com.campusorbit.campusorbit_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.campusorbit.campusorbit_backend.entity.Admin;
import com.campusorbit.campusorbit_backend.entity.Announcement;
import com.campusorbit.campusorbit_backend.entity.Student;
import com.campusorbit.campusorbit_backend.repository.AdminRepository;
import com.campusorbit.campusorbit_backend.repository.AnnouncementRepository;
import com.campusorbit.campusorbit_backend.repository.StudentRepository;
import com.campusorbit.campusorbit_backend.service.AnnouncementService;

@RestController
@RequestMapping("/api/announcements")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AnnouncementController {

    private final AnnouncementService announcementService;
    private final AnnouncementRepository announcementRepository;
    private final StudentRepository studentRepository;
    private final AdminRepository adminRepository;

    public AnnouncementController(
            AnnouncementService announcementService,
            AnnouncementRepository announcementRepository,
            StudentRepository studentRepository,
            AdminRepository adminRepository) {

        this.announcementService = announcementService;
        this.announcementRepository = announcementRepository;
        this.studentRepository = studentRepository;
        this.adminRepository = adminRepository;
    }

    // ADMIN: All announcements
    // PRINCIPAL: College announcements
    // HOD: Own department announcements
    @GetMapping
    public ResponseEntity<List<Announcement>> getAllAnnouncements(
            Authentication authentication) {

        Admin admin = getAuthority(authentication);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        String role = getRole(admin);
        List<Announcement> announcements =
                announcementService.getAllAnnouncements();

        if (role.equals("ADMIN")) {
            return ResponseEntity.ok(announcements);
        }

        if (role.equals("PRINCIPAL")) {
            return ResponseEntity.ok(
                    announcements.stream()
                            .filter(a -> "College".equalsIgnoreCase(
                                    a.getVisibility()))
                            .toList()
            );
        }

        if (role.equals("HOD")) {
            return ResponseEntity.ok(
                    announcements.stream()
                            .filter(a -> isOwnDepartmentAnnouncement(a, admin))
                            .toList()
            );
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    }

    // STUDENT: Audience-based announcements
    @GetMapping("/student-visible")
    public ResponseEntity<List<Announcement>> getStudentAnnouncements(
            Authentication authentication) {

        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Student student = studentRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        if (student == null) {
            return ResponseEntity.notFound().build();
        }

        List<Announcement> visibleAnnouncements =
                announcementService.getAllAnnouncements()
                        .stream()
                        .filter(a -> {

                            String visibility = a.getVisibility();

                            if (visibility == null) {
                                return false;
                            }

                            if (visibility.equalsIgnoreCase("College")) {
                                return true;
                            }

                            if (visibility.equalsIgnoreCase("Program")) {
                                return matches(
                                        a.getProgram(), student.getProgram());
                            }

                            if (visibility.equalsIgnoreCase("Department")) {
                                return matches(
                                        a.getProgram(), student.getProgram())
                                        && matches(
                                        a.getDepartment(), student.getDepartment());
                            }

                            if (visibility.equalsIgnoreCase("Year")) {
                                return matches(
                                        a.getProgram(), student.getProgram())
                                        && matches(
                                        a.getDepartment(), student.getDepartment())
                                        && normalizeYear(a.getTargetYear())
                                        .equals(normalizeYear(student.getYear()));
                            }

                            return false;
                        })
                        .toList();

        return ResponseEntity.ok(visibleAnnouncements);
    }

    // Create announcement
    @PostMapping
    public ResponseEntity<?> createAnnouncement(
            @RequestBody Announcement announcement,
            Authentication authentication) {

        Admin admin = getAuthority(authentication);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Authority access required");
        }

        String role = getRole(admin);

        if (role.equals("ADMIN")) {

            announcement.setIssuedBy(admin.getName());

        } else if (role.equals("PRINCIPAL")) {

            announcement.setVisibility("College");
            announcement.setProgram(null);
            announcement.setDepartment(null);
            announcement.setTargetYear(null);
            announcement.setIssuedBy(admin.getName());

        } else if (role.equals("HOD")) {

            if (admin.getProgram() == null
                    || admin.getDepartment() == null) {

                return ResponseEntity.badRequest()
                        .body("HOD program and department are not configured");
            }

            announcement.setVisibility("Department");
            announcement.setProgram(admin.getProgram());
            announcement.setDepartment(admin.getDepartment());
            announcement.setTargetYear(null);
            announcement.setIssuedBy(admin.getName());

        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(
                announcementService.createAnnouncement(announcement)
        );
    }

    // Delete announcement
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAnnouncement(
            @PathVariable Long id,
            Authentication authentication) {

        Admin admin = getAuthority(authentication);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Announcement announcement = announcementRepository
                .findById(id)
                .orElse(null);

        if (announcement == null) {
            return ResponseEntity.notFound().build();
        }

        String role = getRole(admin);

        if (role.equals("ADMIN")) {

            announcementService.deleteAnnouncement(id);
            return ResponseEntity.ok().build();
        }

        if (role.equals("PRINCIPAL")
                && "College".equalsIgnoreCase(announcement.getVisibility())) {

            announcementService.deleteAnnouncement(id);
            return ResponseEntity.ok().build();
        }

        if (role.equals("HOD")
                && isOwnDepartmentAnnouncement(announcement, admin)) {

            announcementService.deleteAnnouncement(id);
            return ResponseEntity.ok().build();
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("You cannot delete this announcement");
    }

    private Admin getAuthority(Authentication authentication) {

        if (authentication == null) {
            return null;
        }

        return adminRepository
                .findByEmail(authentication.getName())
                .orElse(null);
    }

    private String getRole(Admin admin) {

        if (admin.getRole() == null || admin.getRole().isBlank()) {
            return "ADMIN";
        }

        return admin.getRole().trim().toUpperCase();
    }

    private boolean isOwnDepartmentAnnouncement(
            Announcement announcement,
            Admin admin) {

        return "Department".equalsIgnoreCase(announcement.getVisibility())
                && matches(announcement.getProgram(), admin.getProgram())
                && matches(announcement.getDepartment(), admin.getDepartment());
    }

    private boolean matches(String first, String second) {

        return first != null
                && second != null
                && first.trim().equalsIgnoreCase(second.trim());
    }

    private String normalizeYear(String year) {

        if (year == null) {
            return "";
        }

        return year.trim()
                .replaceAll("(?i)\\s*year$", "")
                .trim()
                .toLowerCase();
    }
}