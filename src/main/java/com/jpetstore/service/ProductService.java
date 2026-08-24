package com.jpetstore.service;

import com.jpetstore.entity.Category;
import com.jpetstore.entity.Product;
import com.jpetstore.repository.CategoryRepository;
import com.jpetstore.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

/**
 * Service layer for {@link Product}.
 *
 * Depends on both ProductRepository (for product persistence) and
 * CategoryRepository (to validate that a product's category actually
 * exists before saving).
 */
@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    @Autowired
    public ProductService(ProductRepository productRepository,
                          CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    /**
     * Returns all products.
     */
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    /**
     * Returns a single product by id, if it exists.
     */
    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    /**
     * Returns all products belonging to a given category id.
     */
    public List<Product> getProductsByCategoryId(Long categoryId) {
        return productRepository.findByCategoryId(categoryId);
    }

    /**
     * Creates a new product.
     * Validates that the referenced category exists before saving;
     * throws IllegalArgumentException if it does not.
     */
    public Product createProduct(Product product) {
        Long categoryId = product.getCategory() != null ? product.getCategory().getId() : null;
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Category with id " + categoryId + " does not exist"));
        product.setCategory(category);
        return productRepository.save(product);
    }

    /**
     * Updates an existing product's fields, including its category.
     * Returns an empty Optional if the product does not exist.
     * Throws IllegalArgumentException if the referenced category does not exist.
     */
    public Optional<Product> updateProduct(Long id, Product updatedProduct) {
        return productRepository.findById(id)
                .map(existingProduct -> {
                    Long categoryId = updatedProduct.getCategory() != null
                            ? updatedProduct.getCategory().getId() : null;
                    Category category = categoryRepository.findById(categoryId)
                            .orElseThrow(() -> new IllegalArgumentException(
                                    "Category with id " + categoryId + " does not exist"));

                    existingProduct.setName(updatedProduct.getName());
                    existingProduct.setDescription(updatedProduct.getDescription());
                    existingProduct.setPrice(updatedProduct.getPrice());
                    existingProduct.setStockQuantity(updatedProduct.getStockQuantity());
                    existingProduct.setCategory(category);
                    return productRepository.save(existingProduct);
                });
    }

    /**
     * Deletes a product by id.
     * Returns true if a product was found and deleted, false if it did not exist.
     */
    public boolean deleteProduct(Long id) {
        if (productRepository.existsById(id)) {
            productRepository.deleteById(id);
            return true;
        }
        return false;
    }
}