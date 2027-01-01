package com.campusorbit.campusorbit_backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.campusorbit.campusorbit_backend.entity.Event;
import com.campusorbit.campusorbit_backend.repository.EventRepository;

@Service
public class EventService {

    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    // Get all events
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    // Create new event
    public Event createEvent(Event event) {
        return eventRepository.save(event);
    }

    // Delete event
    public void deleteEvent(Long id) {
        eventRepository.deleteById(id);
    }
}