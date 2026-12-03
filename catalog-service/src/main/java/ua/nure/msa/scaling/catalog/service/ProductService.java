package ua.nure.msa.scaling.catalog.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import ua.nure.msa.scaling.catalog.model.NewProduct;
import ua.nure.msa.scaling.catalog.model.Product;
import ua.nure.msa.scaling.catalog.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> findAll() {
        return productRepository.findAll();
    }

    public Product getById(long id) {
        return productRepository.findById(id).orElseThrow(() -> new ProductNotFoundException(id));
    }

    public Product create(NewProduct product) {
        if (product.sku() == null || product.sku().isBlank()) {
            throw new IllegalArgumentException("sku must not be blank");
        }
        if (product.name() == null || product.name().isBlank()) {
            throw new IllegalArgumentException("name must not be blank");
        }
        if (product.price() == null || product.price().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("price must be greater than 0");
        }
        if (product.stock() < 0) {
            throw new IllegalArgumentException("stock must not be negative");
        }
        return productRepository.insert(product);
    }
}
