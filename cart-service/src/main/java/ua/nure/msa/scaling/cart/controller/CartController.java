package ua.nure.msa.scaling.cart.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import ua.nure.msa.scaling.cart.model.AddItemRequest;
import ua.nure.msa.scaling.cart.model.CartResponse;
import ua.nure.msa.scaling.cart.service.CartService;

@RestController
@RequestMapping("/api/cart/carts")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping("/{cartId}")
    public CartResponse get(@PathVariable String cartId) {
        return CartResponse.from(cartService.getCart(cartId));
    }

    @PostMapping("/{cartId}/items")
    public CartResponse addItem(@PathVariable String cartId, @RequestBody AddItemRequest request) {
        return CartResponse.from(cartService.addItem(cartId, request.productId(), request.quantity()));
    }

    @DeleteMapping("/{cartId}/items/{productId}")
    public CartResponse removeItem(@PathVariable String cartId, @PathVariable long productId) {
        return CartResponse.from(cartService.removeItem(cartId, productId));
    }

    @DeleteMapping("/{cartId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clear(@PathVariable String cartId) {
        cartService.clear(cartId);
    }
}
