package ua.nure.msa.scaling.cart.model;

/** Request body of POST /api/cart/carts/{cartId}/items. */
public record AddItemRequest(long productId, int quantity) {
}
