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

import com.campusorbit.campusorbit_backend.entity.EventRegistration;
import com.campusorbit.campusorbit_backend.entity.Student;
import com.campusorbit.campusorbit_backend.repository.StudentRepository;
import com.campusorbit.campusorbit_backend.service.EventRegistrationService;

@RestController
@RequestMapping("/api/event-registrations")
@CrossOrigin(origins = "http://localhost:5173")
public class EventRegistrationController {

    private final EventRegistrationService service;
    private final StudentRepository studentRepository;

    public EventRegistrationController(
            EventRegistrationService service,
            StudentRepository studentRepository) {
        this.service = service;
        this.studentRepository = studentRepository;
    }

    // Student: Register for an event
    @PostMapping
    public ResponseEntity<?> registerStudent(
            @RequestBody EventRegistration registration,
            Authentication authentication) {

        try {
            Student student = studentRepository
                    .findByEmail(authentication.getName())
                    .orElseThrow(() -> new RuntimeException("Student not found"));

            // Identity comes from authenticated account, not frontend
            registration.setStudentName(student.getName());
            registration.setStudentEmail(student.getEmail());
            registration.setId(null);
            registration.setRegistrationDate(null);

            EventRegistration savedRegistration =
                    service.registerStudent(registration);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(savedRegistration);

        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(e.getMessage());
        }
    }

    // Admin: Get all registrations
    @GetMapping
    public List<EventRegistration> getAllRegistrations() {
        return service.getAllRegistrations();
    }

    // Student: Get only their own registrations
    @GetMapping("/my")
    public List<EventRegistration> getMyRegistrations(
            Authentication authentication) {

        return service.getMyRegistrations(authentication.getName());
    }

    // Admin: Get registrations for a particular event
    @GetMapping("/event/{eventId}")
    public List<EventRegistration> getRegistrationsByEvent(
            @PathVariable Long eventId) {

        return service.getRegistrationsByEvent(eventId);
    }

    // Admin: Delete registration
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteRegistration(
            @PathVariable Long id) {

        service.deleteRegistration(id);

        return ResponseEntity.ok(
                "Event registration deleted successfully!"
        );
    }
}