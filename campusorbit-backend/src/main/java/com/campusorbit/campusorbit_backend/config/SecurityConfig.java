package com.campusorbit.campusorbit_backend.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration) throws Exception {

        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())

            .authorizeHttpRequests(auth -> auth

                // PUBLIC
                .requestMatchers("/api/health").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/register").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()

                // STUDENT: Student-visible content
                .requestMatchers(
                        HttpMethod.GET,
                        "/api/announcements/student-visible")
                    .hasRole("STUDENT")

                .requestMatchers(
                        HttpMethod.GET,
                        "/api/events/student-visible")
                    .hasRole("STUDENT")

                .requestMatchers(
                        HttpMethod.GET,
                        "/api/opportunities/student-visible")
                    .hasRole("STUDENT")

                // ADMIN, PRINCIPAL, HOD: Authority content
                .requestMatchers(HttpMethod.GET, "/api/announcements")
                    .hasAnyRole("ADMIN", "PRINCIPAL", "HOD")

                .requestMatchers(HttpMethod.GET, "/api/events")
                    .hasAnyRole("ADMIN", "PRINCIPAL", "HOD")

                // ADMIN: All opportunities
                .requestMatchers(HttpMethod.GET, "/api/opportunities")
                    .hasRole("ADMIN")

                // STUDENT: Own registrations
                .requestMatchers(
                        HttpMethod.GET,
                        "/api/event-registrations/my")
                    .hasRole("STUDENT")

                // ADMIN: All registrations
                .requestMatchers(
                        HttpMethod.GET,
                        "/api/event-registrations",
                        "/api/event-registrations/event/**")
                    .hasRole("ADMIN")

                // STUDENT: Register for events
                .requestMatchers(
                        HttpMethod.POST,
                        "/api/event-registrations")
                    .hasRole("STUDENT")

                // ADMIN: Student management
                .requestMatchers("/api/students/**")
                    .hasRole("ADMIN")

                // Announcement management
                .requestMatchers(
                        HttpMethod.POST,
                        "/api/announcements/**")
                    .hasAnyRole("ADMIN", "PRINCIPAL", "HOD")

                .requestMatchers(
                        HttpMethod.DELETE,
                        "/api/announcements/**")
                    .hasAnyRole("ADMIN", "PRINCIPAL", "HOD")

                .requestMatchers(
                        HttpMethod.PUT,
                        "/api/announcements/**")
                    .hasRole("ADMIN")

                // Event management
                .requestMatchers(
                        HttpMethod.POST,
                        "/api/events/**")
                    .hasAnyRole("ADMIN", "PRINCIPAL", "HOD")

                .requestMatchers(
                        HttpMethod.DELETE,
                        "/api/events/**")
                    .hasAnyRole("ADMIN", "PRINCIPAL", "HOD")

                .requestMatchers(
                        HttpMethod.PUT,
                        "/api/events/**")
                    .hasRole("ADMIN")

                // Opportunity management: ADMIN only
                .requestMatchers(
                        HttpMethod.POST,
                        "/api/opportunities/**")
                    .hasRole("ADMIN")

                .requestMatchers(
                        HttpMethod.PUT,
                        "/api/opportunities/**")
                    .hasRole("ADMIN")

                .requestMatchers(
                        HttpMethod.DELETE,
                        "/api/opportunities/**")
                    .hasRole("ADMIN")

                // Registration deletion: ADMIN only
                .requestMatchers(
                        HttpMethod.DELETE,
                        "/api/event-registrations/**")
                    .hasRole("ADMIN")

                // All remaining APIs require authentication
                .anyRequest().authenticated()
            )

            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())

            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .logoutSuccessHandler((request, response, authentication) -> {
                    response.setStatus(200);
                    response.setContentType("application/json");
                    response.getWriter().write(
                            "{\"message\":\"Logout successful\"}");
                })
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of("http://localhost:5173"));

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));

        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}