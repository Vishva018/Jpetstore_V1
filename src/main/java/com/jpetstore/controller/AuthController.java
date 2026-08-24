package com.jpetstore.controller;
import java.util.Optional;
import com.jpetstore.dto.AuthResponse;
import com.jpetstore.dto.LoginRequest;
import com.jpetstore.dto.RegisterRequest;
import com.jpetstore.entity.Customer;
import com.jpetstore.security.JwtUtil;
import com.jpetstore.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller exposing public authentication endpoints.
 *
 * Base path: /api/auth
 *
 *   POST /api/auth/register  -> create a new customer account
 *   POST /api/auth/login     -> verify credentials and issue a JWT
 *
 * Both endpoints are publicly accessible (see SecurityConfig) since a user
 * cannot be authenticated before they have registered or logged in.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final CustomerService customerService;
    private final JwtUtil jwtUtil;

    public AuthController(CustomerService customerService, JwtUtil jwtUtil) {
        this.customerService = customerService;
        this.jwtUtil = jwtUtil;
    }

    /**
     * POST /api/auth/register
     * Creates a new customer account and immediately logs them in by
     * returning a JWT, so the frontend doesn't need a separate login call
     * right after registering.
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            Customer customer = customerService.register(
                    request.getFullName(), request.getEmail(), request.getPassword());

            String token = jwtUtil.generateToken(customer.getEmail());

            AuthResponse response = new AuthResponse(
                    token, customer.getId(), customer.getFullName(), customer.getEmail());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }

    /**
     * POST /api/auth/login
     * Verifies email/password and returns a JWT if they are correct.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        Optional<Customer> customerOpt =
                customerService.authenticate(request.getEmail(), request.getPassword());

        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();
            String token = jwtUtil.generateToken(customer.getEmail());
            AuthResponse response = new AuthResponse(
                    token, customer.getId(), customer.getFullName(), customer.getEmail());
            return ResponseEntity.ok(response);
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
    }
}
