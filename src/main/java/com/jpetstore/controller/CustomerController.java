package com.jpetstore.controller;
import java.util.Optional;
import com.jpetstore.entity.Customer;
import com.jpetstore.service.CustomerService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller for the currently authenticated customer.
 *
 * Base path: /api/customers
 *
 *   GET /api/customers/me -> returns the logged-in customer's info.
 *
 * This endpoint is PROTECTED (see SecurityConfig — anything not explicitly
 * listed as public requires a valid JWT). It doubles as a simple way for
 * the frontend to check "is my stored token still valid?" (e.g. before
 * allowing checkout) and to display the logged-in user's name.
 */
@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentCustomer(Authentication authentication) {
        String email = authentication.getName();

        Optional<Customer> customerOpt = customerService.getByEmail(email);

        if (customerOpt.isPresent()) {
            return ResponseEntity.ok(customerOpt.get());
        }

        return ResponseEntity.status(404).body("Customer not found");
    }
}
