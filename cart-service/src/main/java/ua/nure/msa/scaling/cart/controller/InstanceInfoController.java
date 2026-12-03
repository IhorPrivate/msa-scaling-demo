package ua.nure.msa.scaling.cart.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ua.nure.msa.scaling.cart.model.InstanceInfo;
import ua.nure.msa.scaling.cart.service.InstanceInfoService;

@RestController
@RequestMapping("/api/cart")
public class InstanceInfoController {

    private final InstanceInfoService instanceInfoService;

    public InstanceInfoController(InstanceInfoService instanceInfoService) {
        this.instanceInfoService = instanceInfoService;
    }

    @GetMapping("/instance")
    public InstanceInfo instance() {
        return instanceInfoService.current();
    }
}
