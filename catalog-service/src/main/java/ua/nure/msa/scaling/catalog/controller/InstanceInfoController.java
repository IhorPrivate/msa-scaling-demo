package ua.nure.msa.scaling.catalog.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ua.nure.msa.scaling.catalog.model.InstanceInfo;
import ua.nure.msa.scaling.catalog.service.InstanceInfoService;

@RestController
@RequestMapping("/api/catalog")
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
