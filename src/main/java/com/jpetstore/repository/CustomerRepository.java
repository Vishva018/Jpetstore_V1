package com.jpetstore.repository;

import com.jpetstore.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for {@link Customer} entities.
 */
@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    /**
     * Finds a customer by their email address. Used during login to look
     * up the account, and during registration to check for duplicates.
     */
    Optional<Customer> findByEmail(String email);

    /**
     * Returns true if a customer with this email already exists.
     */
    boolean existsByEmail(String email);
}
