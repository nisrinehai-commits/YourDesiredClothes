package ma.yourdesiredclothes.api.admin;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import ma.yourdesiredclothes.api.catalog.ProductStatus;

public record ProductAdminRequest(
        @NotNull Long categoryId,
        @NotBlank @Size(max = 180) String title,
        @NotBlank @Size(max = 10000) String description,
        @NotBlank @Size(max = 100) String brand,
        @NotBlank @Size(max = 30) String labelSize,
        @NotBlank @Size(max = 80) String color,
        @NotBlank @Size(max = 120) String material,
        @Min(1) @Max(5) short conditionRating,
        @NotBlank @Size(max = 2000) String defectsText,
        @NotNull Map<String, BigDecimal> measurements,
        @NotNull @DecimalMin("0.00") BigDecimal price,
        @DecimalMin("0.00") BigDecimal previousPrice,
        @NotNull @DecimalMin("0.00") BigDecimal priceFloor,
        ProductStatus status,
        @NotNull @Size(max = 8) List<@Valid ProductImageInput> images) {}
