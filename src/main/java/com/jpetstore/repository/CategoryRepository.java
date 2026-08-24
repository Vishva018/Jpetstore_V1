package com.jpetstore.repository;

import com.jpetstore.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repository for {@link Category} entities.
 *
 * Extending JpaRepository<Category, Long> automatically provides CRUD
 * operations without needing to write any implementation, including:
 *   - save(Category)
 *   - findById(Long)
 *   - findAll()
 *   - deleteById(Long)
 *   - count()
 *   ...and more.
 *
 * Spring Data JPA generates the implementation of this interface at runtime.
 */
@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    // No custom query methods yet — only base CRUD operations for this step.
}