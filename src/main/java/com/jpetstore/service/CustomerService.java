package com.jpetstore.service;

import com.jpetstore.entity.Customer;
import com.jpetstore.repository.CustomerRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Service layer for {@link Customer} registration and login.
 */
@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerService(CustomerRepository customerRepository,
                            PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Registers a new customer. Throws IllegalArgumentException if the
     * email is already in use. The password is hashed before saving —
     * the plain-text password is never stored.
     */
    public Customer register(String fullName, String email, String rawPassword) {
        if (customerRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        String hashedPassword = passwordEncoder.encode(rawPassword);
        Customer customer = new Customer(fullName, email, hashedPassword);
        return customerRepository.save(customer);
    }

    /**
     * Verifies login credentials. Returns the matching Customer if the
     * email exists and the password matches; otherwise returns empty.
     * Deliberately does not distinguish "no such email" from "wrong
     * password" in its return value, so callers don't leak which one failed.
     */
    public Optional<Customer> authenticate(String email, String rawPassword) {
        return customerRepository.findByEmail(email)
                .filter(customer -> passwordEncoder.matches(rawPassword, customer.getPassword()));
    }

    /**
     * Finds a customer by email (used to look up the current user from
     * the JWT subject).
     */
    public Optional<Customer> getByEmail(String email) {
        return customerRepository.findByEmail(email);
    }
}
