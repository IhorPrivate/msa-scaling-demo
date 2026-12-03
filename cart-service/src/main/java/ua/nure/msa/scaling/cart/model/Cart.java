package ua.nure.msa.scaling.cart.model;

import java.math.BigDecimal;
import java.util.List;

public record Cart(String cartId, List<CartItem> items) {

    public Cart {
        items = List.copyOf(items);
    }

    /** Sum of unitPrice * quantity over all items. */
    public BigDecimal total() {
        return items.stream()
                .map(item -> item.unitPrice().multiply(BigDecimal.valueOf(item.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
