package ua.nure.msa.scaling.cart.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import ua.nure.msa.scaling.cart.client.CatalogClient;
import ua.nure.msa.scaling.cart.client.CatalogProduct;
import ua.nure.msa.scaling.cart.model.Cart;
import ua.nure.msa.scaling.cart.model.CartItem;
import ua.nure.msa.scaling.cart.repository.CartRepository;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CatalogClient catalogClient;

    public CartService(CartRepository cartRepository, CatalogClient catalogClient) {
        this.cartRepository = cartRepository;
        this.catalogClient = catalogClient;
    }

    public Cart getCart(String cartId) {
        return cartRepository.findById(cartId).orElseGet(() -> new Cart(cartId, List.of()));
    }

    public Cart addItem(String cartId, long productId, int quantity) {
        if (quantity < 1) {
            throw new IllegalArgumentException("quantity must be at least 1");
        }
        CatalogProduct product = catalogClient.getProduct(productId);
        List<CartItem> items = new ArrayList<>(getCart(cartId).items());
        int index = indexOf(items, productId);
        if (index >= 0) {
            int merged = items.get(index).quantity() + quantity;
            items.set(index, new CartItem(productId, product.sku(), product.name(), product.price(), merged));
        } else {
            items.add(new CartItem(productId, product.sku(), product.name(), product.price(), quantity));
        }
        return cartRepository.save(new Cart(cartId, items));
    }

    public Cart removeItem(String cartId, long productId) {
        List<CartItem> items = getCart(cartId).items().stream()
                .filter(item -> item.productId() != productId)
                .toList();
        return cartRepository.save(new Cart(cartId, items));
    }

    public void clear(String cartId) {
        cartRepository.deleteById(cartId);
    }

    private static int indexOf(List<CartItem> items, long productId) {
        for (int i = 0; i < items.size(); i++) {
            if (items.get(i).productId() == productId) {
                return i;
            }
        }
        return -1;
    }
}
