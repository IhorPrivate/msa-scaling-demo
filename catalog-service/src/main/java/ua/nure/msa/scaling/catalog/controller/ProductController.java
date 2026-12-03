package ua.nure.msa.scaling.catalog.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import ua.nure.msa.scaling.catalog.model.NewProduct;
import ua.nure.msa.scaling.catalog.model.Product;
import ua.nure.msa.scaling.catalog.model.Quote;
import ua.nure.msa.scaling.catalog.service.ProductService;
import ua.nure.msa.scaling.catalog.service.QuoteService;

@RestController
@RequestMapping("/api/catalog/products")
public class ProductController {

    private final ProductService productService;
    private final QuoteService quoteService;

    public ProductController(ProductService productService, QuoteService quoteService) {
        this.productService = productService;
        this.quoteService = quoteService;
    }

    @GetMapping
    public List<Product> list() {
        return productService.findAll();
    }

    @GetMapping("/{id}")
    public Product get(@PathVariable long id) {
        return productService.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product create(@RequestBody NewProduct product) {
        return productService.create(product);
    }

    @GetMapping("/{id}/quote")
    public Quote quote(@PathVariable long id,
                       @RequestParam(defaultValue = "" + QuoteService.DEFAULT_ITERATIONS) int iterations) {
        return quoteService.quote(id, iterations);
    }
}
