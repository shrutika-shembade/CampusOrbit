package com.campusorbit.campusorbit_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.campusorbit.campusorbit_backend.entity.Admin;
import com.campusorbit.campusorbit_backend.entity.Event;
import com.campusorbit.campusorbit_backend.entity.Student;
import com.campusorbit.campusorbit_backend.repository.AdminRepository;
import com.campusorbit.campusorbit_backend.repository.EventRepository;
import com.campusorbit.campusorbit_backend.repository.StudentRepository;
import com.campusorbit.campusorbit_backend.service.EventService;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class EventController {

    private final EventService eventService;
    private final EventRepository eventRepository;
    private final StudentRepository studentRepository;
    private final AdminRepository adminRepository;

    public EventController(
            EventService eventService,
            EventRepository eventRepository,
            StudentRepository studentRepository,
            AdminRepository adminRepository) {

        this.eventService = eventService;
        this.eventRepository = eventRepository;
        this.studentRepository = studentRepository;
        this.adminRepository = adminRepository;
    }

    // ADMIN: All events
    // PRINCIPAL: College events
    // HOD: Own department events
    @GetMapping
    public ResponseEntity<List<Event>> getAllEvents(
            Authentication authentication) {

        Admin admin = getAuthority(authentication);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        String role = getRole(admin);
        List<Event> events = eventService.getAllEvents();

        if (role.equals("ADMIN")) {
            return ResponseEntity.ok(events);
        }

        if (role.equals("PRINCIPAL")) {
            return ResponseEntity.ok(
                    events.stream()
                            .filter(e -> "College".equalsIgnoreCase(
                                    e.getVisibility()))
                            .toList()
            );
        }

        if (role.equals("HOD")) {
            return ResponseEntity.ok(
                    events.stream()
                            .filter(e -> isOwnDepartmentEvent(e, admin))
                            .toList()
            );
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    }

    // STUDENT: Relevant events
    @GetMapping("/student-visible")
    public ResponseEntity<List<Event>> getStudentEvents(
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

        List<Event> visibleEvents = eventService.getAllEvents()
                .stream()
                .filter(event -> isVisibleToStudent(
                        event.getVisibility(),
                        event.getProgram(),
                        event.getDepartment(),
                        event.getTargetYear(),
                        student))
                .toList();

        return ResponseEntity.ok(visibleEvents);
    }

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

    // Create event
    @PostMapping
    public ResponseEntity<?> createEvent(
            @RequestBody Event event,
            Authentication authentication) {

        Admin admin = getAuthority(authentication);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Authority access required");
        }

        String role = getRole(admin);

        if (role.equals("ADMIN")) {

            event.setIssuedBy(admin.getName());

        } else if (role.equals("PRINCIPAL")) {

            event.setVisibility("College");
            event.setProgram(null);
            event.setDepartment(null);
            event.setTargetYear(null);
            event.setIssuedBy(admin.getName());

        } else if (role.equals("HOD")) {

            if (admin.getProgram() == null
                    || admin.getDepartment() == null) {

                return ResponseEntity.badRequest()
                        .body("HOD program and department are not configured");
            }

            event.setVisibility("Department");
            event.setProgram(admin.getProgram());
            event.setDepartment(admin.getDepartment());
            event.setTargetYear(null);
            event.setIssuedBy(admin.getName());

        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(eventService.createEvent(event));
    }

    // Delete event
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEvent(
            @PathVariable Long id,
            Authentication authentication) {

        Admin admin = getAuthority(authentication);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Event event = eventRepository.findById(id).orElse(null);

        if (event == null) {
            return ResponseEntity.notFound().build();
        }

        String role = getRole(admin);

        if (role.equals("ADMIN")) {

            eventService.deleteEvent(id);
            return ResponseEntity.ok().build();
        }

        if (role.equals("PRINCIPAL")
                && "College".equalsIgnoreCase(event.getVisibility())) {

            eventService.deleteEvent(id);
            return ResponseEntity.ok().build();
        }

        if (role.equals("HOD")
                && isOwnDepartmentEvent(event, admin)) {

            eventService.deleteEvent(id);
            return ResponseEntity.ok().build();
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body("You cannot delete this event");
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

    private boolean isOwnDepartmentEvent(Event event, Admin admin) {

        return "Department".equalsIgnoreCase(event.getVisibility())
                && matches(event.getProgram(), admin.getProgram())
                && matches(event.getDepartment(), admin.getDepartment());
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