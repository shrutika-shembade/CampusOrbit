package com.campusorbit.campusorbit_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.campusorbit.campusorbit_backend.entity.Opportunity;

public interface OpportunityRepository extends JpaRepository<Opportunity, Long> {

}