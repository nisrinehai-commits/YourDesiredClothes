package ma.yourdesiredclothes.api.admin;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import ma.yourdesiredclothes.api.catalog.Product;

public record ProductAdminResponse(Long id, Long categoryId, String title, String description,
        String brand, String labelSize, String color, String material, short conditionRating,
        String defectsText, Map<String, BigDecimal> measurements, BigDecimal price,
        BigDecimal previousPrice, BigDecimal priceFloor, String status, List<ProductImageInput> images,
        Instant createdAt) {
    public static ProductAdminResponse from(Product product) {
        return new ProductAdminResponse(product.getId(), product.getCategory().getId(), product.getTitle(),
                product.getDescription(), product.getBrand(), product.getLabelSize(), product.getColor(),
                product.getMaterial(), product.getConditionRating(), product.getDefectsText(),
                product.getMeasurements(), product.getPrice(), product.getPreviousPrice(), product.getPriceFloor(),
                product.getStatus().name(), product.getImages().stream()
                        .map(image -> new ProductImageInput(image.getUrl(), image.getType())).toList(),
                product.getCreatedAt());
    }
}
