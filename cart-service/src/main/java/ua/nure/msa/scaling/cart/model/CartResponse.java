package ua.nure.msa.scaling.cart.model;

import java.math.BigDecimal;
import java.util.List;

/** JSON view of a cart: {@code { cartId, items, total }}. */
public record CartResponse(String cartId, List<CartItem> items, BigDecimal total) {

    public static CartResponse from(Cart cart) {
        return new CartResponse(cart.cartId(), cart.items(), cart.total());
    }
}
