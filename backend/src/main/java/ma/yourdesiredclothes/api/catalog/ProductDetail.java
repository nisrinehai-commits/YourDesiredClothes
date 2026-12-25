package ma.yourdesiredclothes.api.catalog;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public record ProductDetail(Long id, String title, String description, String brand, String category,
        String labelSize, String color, String material, short conditionRating, String defectsText,
        Map<String, BigDecimal> measurements, BigDecimal price, BigDecimal previousPrice, String status,
        List<String> images, Instant createdAt) {
    static ProductDetail from(Product product) {
        return new ProductDetail(product.getId(), product.getTitle(), product.getDescription(), product.getBrand(),
                product.getCategory().getName(), product.getLabelSize(), product.getColor(), product.getMaterial(),
                product.getConditionRating(), product.getDefectsText(), product.getMeasurements(), product.getPrice(),
                product.getPreviousPrice(), product.getStatus().name(),
                product.getImages().stream().filter(image -> image.getType() != ProductImage.Type.WORN)
                        .map(ProductImage::getUrl).toList(), product.getCreatedAt());
    }
}
