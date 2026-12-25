package ma.yourdesiredclothes.api.delivery;

import java.math.BigDecimal;

public record DeliveryZoneResponse(Long id, String city, BigDecimal providerCost,
        BigDecimal customerFee, short daysMin, short daysMax, boolean active) {
    public static DeliveryZoneResponse from(DeliveryZone zone) {
        return new DeliveryZoneResponse(zone.getId(), zone.getCity(), zone.getProviderCost(),
                zone.getCustomerFee(), zone.getDaysMin(), zone.getDaysMax(), zone.isActive());
    }
}
