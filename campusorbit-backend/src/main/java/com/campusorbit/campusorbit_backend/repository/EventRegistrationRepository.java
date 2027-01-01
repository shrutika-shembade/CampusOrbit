package com.campusorbit.campusorbit_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.campusorbit.campusorbit_backend.entity.EventRegistration;

public interface EventRegistrationRepository
        extends JpaRepository<EventRegistration, Long> {

    boolean existsByEventIdAndStudentEmail(
            Long eventId,
            String studentEmail
    );

    List<EventRegistration> findByEventId(Long eventId);

    List<EventRegistration> findByStudentEmail(String studentEmail);
}