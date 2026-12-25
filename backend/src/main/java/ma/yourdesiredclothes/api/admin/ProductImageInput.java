package ma.yourdesiredclothes.api.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import ma.yourdesiredclothes.api.catalog.ProductImage;

public record ProductImageInput(@NotBlank @Size(max = 2048) String url,
        @NotNull ProductImage.Type type) {}
