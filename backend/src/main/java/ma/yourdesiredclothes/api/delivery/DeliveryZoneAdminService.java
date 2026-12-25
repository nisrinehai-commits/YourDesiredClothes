package ma.yourdesiredclothes.api.delivery;

import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DeliveryZoneAdminService {
    private final DeliveryZoneRepository zones;
    public DeliveryZoneAdminService(DeliveryZoneRepository zones) { this.zones = zones; }

    @Transactional(readOnly = true)
    public List<DeliveryZoneResponse> list() {
        return zones.findAll(Sort.by(Sort.Order.asc("city"))).stream().map(DeliveryZoneResponse::from).toList();
    }

    @Transactional
    public DeliveryZoneResponse create(DeliveryZoneAdminRequest request) {
        validateDates(request);
        String city = normalize(request.city());
        if (zones.existsByCityIgnoreCase(city)) throw duplicate();
        return DeliveryZoneResponse.from(zones.save(DeliveryZone.create(city, request.providerCost(),
                request.customerFee(), request.daysMin(), request.daysMax(), request.active())));
    }

    @Transactional
    public DeliveryZoneResponse update(long id, DeliveryZoneAdminRequest request) {
        DeliveryZone zone = zones.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ville introuvable."));
        String city = normalize(request.city());
        if (!city.equalsIgnoreCase(zone.getCity()) && zones.existsByCityIgnoreCase(city)) throw duplicate();
        validateDates(request);
        zone.update(city, request.providerCost(), request.customerFee(), request.daysMin(), request.daysMax(), request.active());
        return DeliveryZoneResponse.from(zone);
    }

    private String normalize(String city) { return city.trim().replaceAll("\\s+", " "); }
    private void validateDates(DeliveryZoneAdminRequest request) {
        if (request.daysMax() < request.daysMin()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le délai maximum doit être supérieur ou égal au minimum.");
        }
    }
    private ResponseStatusException duplicate() { return new ResponseStatusException(HttpStatus.CONFLICT, "Cette ville est déjà configurée."); }
}
