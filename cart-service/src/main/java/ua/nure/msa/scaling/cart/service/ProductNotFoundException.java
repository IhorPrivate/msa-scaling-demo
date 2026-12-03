package ua.nure.msa.scaling.cart.service;

/** The product requested for the cart does not exist in catalog-service. */
public class ProductNotFoundException extends RuntimeException {

    public ProductNotFoundException(long productId) {
        super("Product " + productId + " not found");
    }
}
