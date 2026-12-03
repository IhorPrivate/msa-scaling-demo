package ua.nure.msa.scaling.catalog.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.stereotype.Service;

import ua.nure.msa.scaling.catalog.model.Product;

import ua.nure.msa.scaling.catalog.model.Quote;

/** CPU-heavy endpoint used as the load target: Monte Carlo price simulation. */
@Service
public class QuoteService {

    public static final int MIN_ITERATIONS = 1_000;
    public static final int MAX_ITERATIONS = 5_000_000;
    public static final int DEFAULT_ITERATIONS = 200_000;

    /** Price steps per simulated path; with 200 000 paths this is ~100 ms of one CPU core. */
    private static final int STEPS = 16;
    private static final double DRIFT = 0.0002;
    private static final double VOLATILITY = 0.01;

    private final ProductService productService;

    public QuoteService(ProductService productService) {
        this.productService = productService;
    }

    public Quote quote(long productId, int iterations) {
        if (iterations < MIN_ITERATIONS || iterations > MAX_ITERATIONS) {
            throw new IllegalArgumentException(
                    "iterations must be between " + MIN_ITERATIONS + " and " + MAX_ITERATIONS);
        }
        Product product = productService.getById(productId);
        long start = System.nanoTime();
        double mean = simulate(product.price().doubleValue(), iterations);
        long computeMs = (System.nanoTime() - start) / 1_000_000;
        BigDecimal quoted = BigDecimal.valueOf(mean).setScale(2, RoundingMode.HALF_UP);
        return new Quote(productId, product.price(), quoted, iterations, computeMs);
    }

    /** Mean final price of {@code iterations} random walks of {@link #STEPS} steps starting at basePrice. */
    private static double simulate(double basePrice, int iterations) {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        double sum = 0;
        for (int i = 0; i < iterations; i++) {
            double price = basePrice;
            for (int step = 0; step < STEPS; step++) {
                price *= Math.exp(DRIFT + VOLATILITY * random.nextGaussian());
            }
            sum += price;
        }
        return sum / iterations;
    }
}
