package com.jpetstore.controller;

import com.jpetstore.dto.CreateOrderRequest;
import com.jpetstore.entity.Customer;
import com.jpetstore.entity.Order;
import com.jpetstore.service.CustomerService;
import com.jpetstore.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

/**
 * REST controller for placing orders and viewing order history.
 *
 * Base path: /api/orders
 *
 *   POST /api/orders     -> place a new order from the cart (checkout)
 *   GET  /api/orders/my  -> the logged-in customer's past orders
 *
 * Both endpoints are PROTECTED — SecurityConfig only explicitly permits
 * /api/auth/** and GET on /api/categories, /api/products, so anything
 * under /api/orders requires a valid "Authorization: Bearer {token}" header.
 * The Authentication object below is populated by JwtAuthenticationFilter
 * from that token.
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final CustomerService customerService;

    public OrderController(OrderService orderService, CustomerService customerService) {
        this.orderService = orderService;
        this.customerService = customerService;
    }

    /**
     * POST /api/orders
     * Places a new order for the currently authenticated customer.
     */
    @PostMapping
    public ResponseEntity<?> createOrder(Authentication authentication,
                                          @Valid @RequestBody CreateOrderRequest request) {
        Optional<Customer> customerOpt = customerService.getByEmail(authentication.getName());

        if (customerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Customer not found");
        }

        try {
            Order order = orderService.createOrder(customerOpt.get(), request);
            return ResponseEntity.status(HttpStatus.CREATED).body(order);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * GET /api/orders/my
     * Returns the currently authenticated customer's order history,
     * most recent first.
     */
    @GetMapping("/my")
    public ResponseEntity<?> getMyOrders(Authentication authentication) {
        Optional<Customer> customerOpt = customerService.getByEmail(authentication.getName());

        if (customerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Customer not found");
        }

        List<Order> orders = orderService.getOrdersForCustomer(customerOpt.get().getId());
        return ResponseEntity.ok(orders);
    }
}
