package ma.yourdesiredclothes.api.catalog;

import java.math.BigDecimal;
import java.time.Instant;

public record ProductSummary(Long id, String title, String brand, String category, String labelSize,
        String color, BigDecimal price, BigDecimal previousPrice, String status,
        String primaryImageUrl, Instant createdAt) {
    static ProductSummary from(Product product) {
        ProductImage image = product.getImages().stream().filter(item -> item.getType() == ProductImage.Type.FLAT)
                .findFirst().orElseGet(() -> product.getImages().stream()
                        .filter(item -> item.getType() != ProductImage.Type.WORN).findFirst().orElse(null));
        return new ProductSummary(product.getId(), product.getTitle(), product.getBrand(),
                product.getCategory().getName(), product.getLabelSize(), product.getColor(), product.getPrice(),
                product.getPreviousPrice(), product.getStatus().name(), image == null ? null : image.getUrl(), product.getCreatedAt());
    }
}
