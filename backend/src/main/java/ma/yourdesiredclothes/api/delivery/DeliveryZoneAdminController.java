package ma.yourdesiredclothes.api.delivery;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/delivery-zones")
@PreAuthorize("hasRole('ADMIN')")
public class DeliveryZoneAdminController {
    private final DeliveryZoneAdminService zones;
    public DeliveryZoneAdminController(DeliveryZoneAdminService zones) { this.zones = zones; }
    @GetMapping public List<DeliveryZoneResponse> list() { return zones.list(); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public DeliveryZoneResponse create(@Valid @RequestBody DeliveryZoneAdminRequest request) { return zones.create(request); }
    @PutMapping("/{id}")
    public DeliveryZoneResponse update(@PathVariable long id, @Valid @RequestBody DeliveryZoneAdminRequest request) { return zones.update(id, request); }
}
