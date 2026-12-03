package ua.nure.msa.scaling.catalog.service;

import java.lang.management.ManagementFactory;
import java.time.Instant;

import org.springframework.stereotype.Service;

import ua.nure.msa.scaling.catalog.config.InstanceIdentity;
import ua.nure.msa.scaling.catalog.model.InstanceInfo;

@Service
public class InstanceInfoService {

    /** JVM start time, read once. */
    private static final Instant STARTED_AT =
            Instant.ofEpochMilli(ManagementFactory.getRuntimeMXBean().getStartTime());

    private final InstanceIdentity identity;

    public InstanceInfoService(InstanceIdentity identity) {
        this.identity = identity;
    }

    public InstanceInfo current() {
        Runtime runtime = Runtime.getRuntime();
        return new InstanceInfo(
                identity.service(),
                identity.hostname(),
                ProcessHandle.current().pid(),
                STARTED_AT,
                runtime.availableProcessors(),
                runtime.maxMemory() / (1024 * 1024),
                Runtime.version().toString());
    }
}
