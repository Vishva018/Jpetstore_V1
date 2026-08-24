package com.jpetstore.repository;

import com.jpetstore.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for {@link Order} entities.
 */
@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    /**
     * Returns all orders for a given customer, most recent first —
     * used to build a customer's order/transaction history.
     */
    List<Order> findByCustomerIdOrderByOrderDateDesc(Long customerId);
}
