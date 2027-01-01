package com.campusorbit.campusorbit_backend.controller;

import java.util.List;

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

import com.campusorbit.campusorbit_backend.entity.Opportunity;
import com.campusorbit.campusorbit_backend.entity.Student;
import com.campusorbit.campusorbit_backend.repository.StudentRepository;
import com.campusorbit.campusorbit_backend.service.OpportunityService;

@RestController
@RequestMapping("/api/opportunities")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class OpportunityController {

    private final OpportunityService opportunityService;
    private final StudentRepository studentRepository;

    public OpportunityController(
            OpportunityService opportunityService,
            StudentRepository studentRepository) {

        this.opportunityService = opportunityService;
        this.studentRepository = studentRepository;
    }

    // Admin: Get all opportunities
    @GetMapping
    public List<Opportunity> getAllOpportunities() {
        return opportunityService.getAllOpportunities();
    }

    // Student: Get only relevant opportunities
    @GetMapping("/student-visible")
    public ResponseEntity<List<Opportunity>> getStudentOpportunities(
            Authentication authentication) {

        if (authentication == null) {
            return ResponseEntity.status(401).build();
        }

        Student student = studentRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        if (student == null) {
            return ResponseEntity.notFound().build();
        }

        List<Opportunity> visibleOpportunities =
                opportunityService.getAllOpportunities()
                        .stream()
                        .filter(opportunity -> isVisibleToStudent(
                                opportunity.getVisibility(),
                                opportunity.getProgram(),
                                opportunity.getDepartment(),
                                opportunity.getTargetYear(),
                                student))
                        .toList();

        return ResponseEntity.ok(visibleOpportunities);
    }

    // Common audience filtering logic
    private boolean isVisibleToStudent(
            String visibility,
            String program,
            String department,
            String targetYear,
            Student student) {

        if (visibility == null) {
            return false;
        }

        if (visibility.equalsIgnoreCase("College")) {
            return true;
        }

        if (visibility.equalsIgnoreCase("Program")) {
            return matches(program, student.getProgram());
        }

        if (visibility.equalsIgnoreCase("Department")) {
            return matches(program, student.getProgram())
                    && matches(department, student.getDepartment());
        }

        if (visibility.equalsIgnoreCase("Year")) {
            return matches(program, student.getProgram())
                    && matches(department, student.getDepartment())
                    && normalizeYear(targetYear)
                    .equals(normalizeYear(student.getYear()));
        }

        return false;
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

    // Admin: Create opportunity
    @PostMapping
    public Opportunity createOpportunity(
            @RequestBody Opportunity opportunity) {

        return opportunityService.createOpportunity(opportunity);
    }

    // Admin: Delete opportunity
    @DeleteMapping("/{id}")
    public void deleteOpportunity(@PathVariable Long id) {
        opportunityService.deleteOpportunity(id);
    }
}