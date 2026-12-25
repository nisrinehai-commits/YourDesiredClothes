package ma.yourdesiredclothes.api.delivery;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record DeliveryZoneAdminRequest(@NotBlank @Size(max = 100) String city,
        @NotNull @DecimalMin("0.00") BigDecimal providerCost,
        @NotNull @DecimalMin("0.00") BigDecimal customerFee,
        @Min(0) @Max(90) short daysMin, @Min(0) @Max(90) short daysMax,
        boolean active) {}
