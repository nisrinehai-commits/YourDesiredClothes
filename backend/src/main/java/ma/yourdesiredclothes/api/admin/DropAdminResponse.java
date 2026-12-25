package ma.yourdesiredclothes.api.admin;

import java.time.Instant;
import java.util.List;
import ma.yourdesiredclothes.api.catalog.ProductDrop;
import ma.yourdesiredclothes.api.catalog.ProductRepository;

public record DropAdminResponse(Long id, String title, String status, Instant publicationAt,
        List<Long> productIds) {
    public static DropAdminResponse from(ProductDrop drop, ProductRepository products) {
        String status = drop.getStatus() == ma.yourdesiredclothes.api.catalog.DropStatus.PLANNED
                && !drop.getPublicationAt().isAfter(Instant.now()) ? "PUBLISHED" : drop.getStatus().name();
        return new DropAdminResponse(drop.getId(), drop.getTitle(), status, drop.getPublicationAt(),
                products.findByDropId(drop.getId()).stream().map(product -> product.getId()).toList());
    }
}
