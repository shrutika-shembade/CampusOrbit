package com.campusorbit.campusorbit_backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.campusorbit.campusorbit_backend.entity.Opportunity;
import com.campusorbit.campusorbit_backend.repository.OpportunityRepository;

@Service
public class OpportunityService {

    private final OpportunityRepository opportunityRepository;

    public OpportunityService(OpportunityRepository opportunityRepository) {
        this.opportunityRepository = opportunityRepository;
    }

    // Get all opportunities
    public List<Opportunity> getAllOpportunities() {
        return opportunityRepository.findAll();
    }

    // Create new opportunity
    public Opportunity createOpportunity(Opportunity opportunity) {
        return opportunityRepository.save(opportunity);
    }

    // Delete opportunity
    public void deleteOpportunity(Long id) {
        opportunityRepository.deleteById(id);
    }
}