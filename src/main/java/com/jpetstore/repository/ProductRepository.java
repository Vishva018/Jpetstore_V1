package com.jpetstore.repository;

import com.jpetstore.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for {@link Product} entities.
 *
 * Extends JpaRepository<Product, Long> for base CRUD operations, plus one
 * custom query method to find all products belonging to a given category.
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    /**
     * Finds all products belonging to the given category id.
     * Spring Data JPA generates the implementation automatically based on
     * the method name (derived query).
     */
    List<Product> findByCategoryId(Long categoryId);
}