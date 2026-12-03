package ua.nure.msa.scaling.cart.repository;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Repository;

import ua.nure.msa.scaling.cart.model.Cart;

/** Keeps carts in the memory of this JVM. */
@Repository
public class InMemoryCartRepository implements CartRepository {

    private final Map<String, Cart> carts = new ConcurrentHashMap<>();

    @Override
    public Optional<Cart> findById(String cartId) {
        return Optional.ofNullable(carts.get(cartId));
    }

    @Override
    public Cart save(Cart cart) {
        carts.put(cart.cartId(), cart);
        return cart;
    }

    @Override
    public void deleteById(String cartId) {
        carts.remove(cartId);
    }
}
