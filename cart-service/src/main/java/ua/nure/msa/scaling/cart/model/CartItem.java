package ua.nure.msa.scaling.cart.model;

import java.math.BigDecimal;

public record CartItem(long productId, String sku, String name, BigDecimal unitPrice, int quantity) {
}
