package ua.nure.msa.scaling.cart.client;

import java.math.BigDecimal;

/** Product as returned by catalog-service: GET /api/catalog/products/{id}. */
public record CatalogProduct(long id, String sku, String name, BigDecimal price, int stock) {
}
