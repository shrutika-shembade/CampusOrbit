package com.campusorbit.campusorbit_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.campusorbit.campusorbit_backend.entity.Event;

public interface EventRepository extends JpaRepository<Event, Long> {

}