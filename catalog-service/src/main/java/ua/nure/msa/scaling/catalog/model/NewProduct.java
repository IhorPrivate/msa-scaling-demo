package ua.nure.msa.scaling.catalog.model;

import java.math.BigDecimal;

/** Request body of POST /api/catalog/products. */
public record NewProduct(String sku, String name, BigDecimal price, int stock) {
}
