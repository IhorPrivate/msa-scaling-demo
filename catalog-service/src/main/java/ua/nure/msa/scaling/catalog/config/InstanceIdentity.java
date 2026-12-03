package ua.nure.msa.scaling.catalog.config;

import java.net.InetAddress;
import java.net.UnknownHostException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Service name and host name of this instance; the pair identifies a replica. */
@Component
public class InstanceIdentity {

    private final String service;
    private final String hostname;

    public InstanceIdentity(@Value("${spring.application.name}") String service) {
        this.service = service;
        this.hostname = detectHostname();
    }

    public String service() {
        return service;
    }

    /** Container id in Docker, pod name in Kubernetes, machine name in the IDE. */
    public String hostname() {
        return hostname;
    }

    /** Value of the X-Served-By header: {@code <service>@<hostname>}. */
    public String servedBy() {
        return service + "@" + hostname;
    }

    private static String detectHostname() {
        String env = System.getenv("HOSTNAME");
        if (env != null && !env.isBlank()) {
            return env;
        }
        try {
            return InetAddress.getLocalHost().getHostName();
        } catch (UnknownHostException e) {
            return "unknown";
        }
    }
}
