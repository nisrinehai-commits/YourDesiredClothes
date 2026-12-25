package ma.yourdesiredclothes.api.catalog;

import java.time.Instant;

public record DropFeed(DropSummary drop, PageResponse<ProductSummary> products) {
    public record DropSummary(Long id, String title, Instant publicationAt) {}
}
