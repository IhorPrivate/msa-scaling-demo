package ua.nure.msa.scaling.cart.repository;

import java.util.Optional;

import ua.nure.msa.scaling.cart.model.Cart;

public interface CartRepository {

    Optional<Cart> findById(String cartId);

    Cart save(Cart cart);

    void deleteById(String cartId);
}
