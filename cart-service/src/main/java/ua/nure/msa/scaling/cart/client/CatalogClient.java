package ua.nure.msa.scaling.cart.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import ua.nure.msa.scaling.cart.service.ProductNotFoundException;

/** HTTP client of catalog-service. */
@Component
public class CatalogClient {

    private final RestClient restClient;

    public CatalogClient(RestClient.Builder builder,
                         @Value("${catalog.base-url:http://catalog-service:8080}") String baseUrl) {
        this.restClient = builder.baseUrl(baseUrl).build();
    }

    public CatalogProduct getProduct(long productId) {
        return restClient.get()
                .uri("/api/catalog/products/{id}", productId)
                .retrieve()
                .onStatus(status -> status.isSameCodeAs(HttpStatus.NOT_FOUND), (request, response) -> {
                    throw new ProductNotFoundException(productId);
                })
                .body(CatalogProduct.class);
    }
}
