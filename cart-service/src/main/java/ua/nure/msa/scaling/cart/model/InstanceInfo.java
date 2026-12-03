package ua.nure.msa.scaling.cart.model;

import java.time.Instant;

/** Describes the JVM instance that served the request (GET /api/cart/instance). */
public record InstanceInfo(
        String service,
        String instanceId,
        long pid,
        Instant startedAt,
        int availableProcessors,
        long maxHeapMb,
        String javaVersion) {
}
