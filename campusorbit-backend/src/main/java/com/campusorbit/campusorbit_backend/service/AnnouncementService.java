package com.campusorbit.campusorbit_backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.campusorbit.campusorbit_backend.entity.Announcement;
import com.campusorbit.campusorbit_backend.repository.AnnouncementRepository;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;

    public AnnouncementService(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
    }

    // Get all announcements
    public List<Announcement> getAllAnnouncements() {
        return announcementRepository.findAll();
    }

    // Save announcement
    public Announcement createAnnouncement(Announcement announcement) {
        return announcementRepository.save(announcement);
    }

    // Delete announcement
    public void deleteAnnouncement(Long id) {
        announcementRepository.deleteById(id);
    }
}
