package ma.yourdesiredclothes.api.catalog;

import java.time.Instant;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DropPublicService {
    private final ProductDropRepository drops;
    private final ProductRepository products;
    public DropPublicService(ProductDropRepository drops, ProductRepository products) {
        this.drops = drops;
        this.products = products;
    }

    @Transactional(readOnly = true)
    public DropFeed latest() {
        var latest = drops.findLatestPublic(Instant.now()).orElse(null);
        if (latest == null) return new DropFeed(null, new PageResponse<>(java.util.List.of(), 0, 24, 0, 0));
        var productPage = products.findAll((root, query, cb) -> cb.and(
                        cb.equal(root.get("drop").get("id"), latest.getId()),
                        cb.notEqual(root.get("status"), ProductStatus.DRAFT),
                        cb.notEqual(root.get("status"), ProductStatus.ARCHIVED)),
                PageRequest.of(0, 24, Sort.by(Sort.Direction.DESC, "createdAt")));
        return new DropFeed(new DropFeed.DropSummary(latest.getId(), latest.getTitle(), latest.getPublicationAt()),
                PageResponse.from(productPage, ProductSummary::from));
    }

    @Transactional(readOnly = true)
    public DropFeed.DropSummary nextScheduled() {
        return drops.findNextScheduled(Instant.now())
                .map(drop -> new DropFeed.DropSummary(drop.getId(), drop.getTitle(), drop.getPublicationAt()))
                .orElse(null);
    }
}
