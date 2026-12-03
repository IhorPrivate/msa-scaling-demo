package ua.nure.msa.scaling.catalog.model;

import java.time.Instant;

/** Describes the JVM instance that served the request (GET /api/catalog/instance). */
public record InstanceInfo(
        String service,
        String instanceId,
        long pid,
        Instant startedAt,
        int availableProcessors,
        long maxHeapMb,
        String javaVersion) {
}
