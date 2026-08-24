package com.jpetstore.service;

import com.jpetstore.dto.CreateOrderRequest;
import com.jpetstore.dto.OrderItemRequest;
import com.jpetstore.entity.Customer;
import com.jpetstore.entity.Order;
import com.jpetstore.entity.OrderItem;
import com.jpetstore.entity.Product;
import com.jpetstore.repository.OrderRepository;
import com.jpetstore.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Service layer for {@link Order}. Handles turning a cart (list of
 * product ids + quantities) into a persisted Order with snapshotted
 * OrderItems, and retrieving a customer's past orders.
 */
@Service
public class OrderService {

    private static final String STATUS_PLACED = "PLACED";

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    /**
     * Creates a new order for the given customer from the submitted cart
     * items. Looks up each product to snapshot its current name and price,
     * and to verify it actually exists.
     *
     * Throws IllegalArgumentException if any referenced product does not exist.
     */
    public Order createOrder(Customer customer, CreateOrderRequest request) {
        Order order = new Order(customer, LocalDateTime.now(), BigDecimal.ZERO, STATUS_PLACED);

        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemRequest itemRequest : request.getItems()) {
            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Product with id " + itemRequest.getProductId() + " does not exist"));

            OrderItem item = new OrderItem(
                    product,
                    product.getName(),
                    product.getPrice(),
                    itemRequest.getQuantity()
            );

            order.addItem(item);

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity())));
        }

        order.setTotalAmount(total);

        return orderRepository.save(order);
    }

    /**
     * Returns the given customer's order history, most recent first.
     */
    public List<Order> getOrdersForCustomer(Long customerId) {
        return orderRepository.findByCustomerIdOrderByOrderDateDesc(customerId);
    }
}
