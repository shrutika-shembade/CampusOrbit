package com.campusorbit.campusorbit_backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.campusorbit.campusorbit_backend.entity.EventRegistration;
import com.campusorbit.campusorbit_backend.repository.EventRegistrationRepository;

@Service
public class EventRegistrationService {

    private final EventRegistrationRepository repository;

    public EventRegistrationService(
            EventRegistrationRepository repository) {
        this.repository = repository;
    }

    // Register student for an event
    public EventRegistration registerStudent(EventRegistration registration) {

        boolean alreadyRegistered =
                repository.existsByEventIdAndStudentEmail(
                        registration.getEventId(),
                        registration.getStudentEmail()
                );

        if (alreadyRegistered) {
            throw new RuntimeException(
                    "Student has already registered for this event."
            );
        }

        return repository.save(registration);
    }

    // Admin: Get all registrations
    public List<EventRegistration> getAllRegistrations() {
        return repository.findAll();
    }

    // Student: Get only their own registrations
    public List<EventRegistration> getMyRegistrations(String studentEmail) {
        return repository.findByStudentEmail(studentEmail);
    }

    // Admin: Get registrations by event ID
    public List<EventRegistration> getRegistrationsByEvent(Long eventId) {
        return repository.findByEventId(eventId);
    }

    // Admin: Delete registration
    public void deleteRegistration(Long id) {
        repository.deleteById(id);
    }
}