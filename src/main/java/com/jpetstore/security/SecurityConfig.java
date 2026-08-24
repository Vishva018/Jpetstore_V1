package com.jpetstore.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Central security configuration.
 *
 * Public (no login required):
 *   - Static frontend files (/, /index.html, /pages/**, /css/**, /js/**)
 *   - GET requests to /api/categories/** and /api/products/** (browsing)
 *   - POST /api/auth/register and /api/auth/login
 *
 * Protected (must send a valid "Authorization: Bearer {token}" header):
 *   - Everything else, including /api/orders/** (checkout) and
 *     /api/customers/me
 *
 * Session management is set to STATELESS because authentication is handled
 * entirely via JWT on each request — the server does not keep a login
 * session in memory or in a cookie.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    /**
     * BCryptPasswordEncoder is used to hash passwords before storing them,
     * and to verify a submitted password against the stored hash at login.
     * It is intentionally one-way — there is no way to "decrypt" a hash
     * back into the original password.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // REST API using JWT does not need CSRF protection (no browser cookies/sessions involved)
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth
                        // Static frontend files
                        .requestMatchers(
                                "/", "/index.html",
                                "/pages/**", "/css/**", "/js/**"
                        ).permitAll()

                        // Public auth endpoints
                        .requestMatchers("/api/auth/**").permitAll()

                        // Public browsing endpoints (read-only)
                        .requestMatchers(HttpMethod.GET, "/api/categories/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/products/**").permitAll()

                        // Everything else requires a valid JWT
                        .anyRequest().authenticated()
                )

                // Insert our JWT filter before Spring Security's default
                // username/password filter, since we're not using that flow.
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
