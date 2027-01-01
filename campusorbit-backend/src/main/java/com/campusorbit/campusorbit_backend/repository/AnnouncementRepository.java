package com.campusorbit.campusorbit_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.campusorbit.campusorbit_backend.entity.Announcement;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {

}