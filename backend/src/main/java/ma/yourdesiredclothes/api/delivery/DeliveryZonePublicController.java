package ma.yourdesiredclothes.api.delivery;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/delivery-zones")
public class DeliveryZonePublicController {
    private final DeliveryZoneRepository zones;
    public DeliveryZonePublicController(DeliveryZoneRepository zones) { this.zones = zones; }
    @GetMapping
    public List<PublicDeliveryZoneResponse> list() {
        return zones.findByActiveTrue(Sort.by(Sort.Order.asc("city"))).stream()
                .map(PublicDeliveryZoneResponse::from).toList();
    }
}
