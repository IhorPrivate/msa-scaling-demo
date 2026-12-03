package ua.nure.msa.scaling.catalog.web;

import java.io.IOException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import ua.nure.msa.scaling.catalog.config.InstanceIdentity;

/** Adds {@code X-Served-By: <service>@<hostname>} to every response. */
@Component
public class ServedByFilter extends OncePerRequestFilter {

    public static final String HEADER = "X-Served-By";

    private final InstanceIdentity identity;

    public ServedByFilter(InstanceIdentity identity) {
        this.identity = identity;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        // Set before the chain runs: headers cannot be added once the response is committed.
        response.setHeader(HEADER, identity.servedBy());
        chain.doFilter(request, response);
    }
}
