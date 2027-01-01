package com.campusorbit.campusorbit_backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import com.campusorbit.campusorbit_backend.entity.Admin;
import com.campusorbit.campusorbit_backend.repository.AdminRepository;

@Component
public class AdminDataInitializer implements CommandLineRunner {

    private final AdminRepository adminRepository;

    public AdminDataInitializer(AdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    @Override
    public void run(String... args) {

        String adminPassword = System.getenv("CAMPUSORBIT_ADMIN_PASSWORD");

        if (adminPassword == null || adminPassword.isBlank()) {
            System.out.println(
                "ADMIN INITIALIZATION SKIPPED: Environment password not configured."
            );
            return;
        }

        if (!adminRepository.existsByEmail("admin@campusorbit.com")) {

            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

            Admin admin = new Admin();

            admin.setName("CampusOrbit Admin");
            admin.setEmail("admin@campusorbit.com");
            admin.setPassword(encoder.encode(adminPassword));
            admin.setDesignation("System Administrator");
            admin.setAdminId("ADMIN001");

            adminRepository.save(admin);

            System.out.println("DEFAULT ADMIN ACCOUNT CREATED!");
        }
    }
}