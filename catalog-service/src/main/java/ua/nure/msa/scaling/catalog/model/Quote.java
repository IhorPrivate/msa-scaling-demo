package ua.nure.msa.scaling.catalog.model;

import java.math.BigDecimal;

/** Result of the CPU-heavy price calculation. */
public record Quote(long productId, BigDecimal basePrice, BigDecimal quotedPrice, int iterations, long computeMs) {
}
