package ma.yourdesiredclothes.api.delivery;

import java.math.BigDecimal;

public record PublicDeliveryZoneResponse(Long id, String city, BigDecimal customerFee,
        short daysMin, short daysMax) {
    public static PublicDeliveryZoneResponse from(DeliveryZone zone) {
        return new PublicDeliveryZoneResponse(zone.getId(), zone.getCity(), zone.getCustomerFee(),
                zone.getDaysMin(), zone.getDaysMax());
    }
}
