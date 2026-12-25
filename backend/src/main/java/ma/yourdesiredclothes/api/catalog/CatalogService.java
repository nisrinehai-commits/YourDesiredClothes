package ma.yourdesiredclothes.api.catalog;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CatalogService {
    private final ProductRepository products;
    private final CategoryRepository categories;

    public CatalogService(ProductRepository products, CategoryRepository categories) {
        this.products = products;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductSummary> list(Long categoryId, String size, String color, String brand,
            Short conditionRating, BigDecimal minPrice, BigDecimal maxPrice, String keyword, String sort, int page, int pageSize) {
        if (page < 0 || pageSize < 1 || pageSize > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Paramètres de pagination invalides.");
        }
        if (conditionRating != null && (conditionRating < 1 || conditionRating > 5)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La note d’état doit être comprise entre 1 et 5.");
        }
        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le prix minimum dépasse le prix maximum.");
        }
        Sort order = switch (sort == null ? "newest" : sort.toLowerCase(Locale.ROOT)) {
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            case "price-asc" -> Sort.by(Sort.Direction.ASC, "price").and(Sort.by(Sort.Direction.DESC, "createdAt"));
            case "price-desc" -> Sort.by(Sort.Direction.DESC, "price").and(Sort.by(Sort.Direction.DESC, "createdAt"));
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tri non pris en charge.");
        };
        Specification<Product> spec = (root, query, cb) -> cb.and(
                cb.notEqual(root.get("status"), ProductStatus.DRAFT),
                cb.notEqual(root.get("status"), ProductStatus.ARCHIVED),
                cb.or(root.get("drop").isNull(),
                        cb.equal(root.get("drop").get("status"), DropStatus.PUBLISHED),
                        cb.and(cb.equal(root.get("drop").get("status"), DropStatus.PLANNED),
                                cb.lessThanOrEqualTo(root.get("drop").get("publicationAt"), java.time.Instant.now()))));
        if (categoryId != null) spec = spec.and((root, query, cb) -> cb.equal(root.get("category").get("id"), categoryId));
        if (notBlank(size)) spec = spec.and((root, query, cb) -> cb.equal(cb.lower(root.get("labelSize")), size.trim().toLowerCase(Locale.ROOT)));
        if (notBlank(color)) spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("color")), contains(color)));
        if (notBlank(brand)) spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("brand")), contains(brand)));
        if (conditionRating != null) spec = spec.and((root, query, cb) -> cb.equal(root.get("conditionRating"), conditionRating));
        if (minPrice != null) spec = spec.and((root, query, cb) -> cb.greaterThanOrEqualTo(root.get("price"), minPrice));
        if (maxPrice != null) spec = spec.and((root, query, cb) -> cb.lessThanOrEqualTo(root.get("price"), maxPrice));
        if (notBlank(keyword)) {
            String term = contains(keyword);
            spec = spec.and((root, criteria, cb) -> cb.or(
                    cb.like(cb.lower(root.get("title")), term),
                    cb.like(cb.lower(root.get("brand")), term),
                    cb.like(cb.lower(root.get("description")), term)));
        }
        return PageResponse.from(products.findAll(spec, PageRequest.of(page, pageSize, order)), ProductSummary::from);
    }

    @Transactional(readOnly = true)
    public ProductDetail detail(long id) {
        Product product = products.findById(id)
                .filter(item -> item.getStatus() != ProductStatus.DRAFT && item.getStatus() != ProductStatus.ARCHIVED)
                .filter(item -> item.getDrop() == null || item.getDrop().getStatus() == DropStatus.PUBLISHED
                        || item.getDrop().getStatus() == DropStatus.PLANNED
                                && !item.getDrop().getPublicationAt().isAfter(java.time.Instant.now()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pièce introuvable."));
        return ProductDetail.from(product);
    }

    @Transactional(readOnly = true)
    public List<CategorySummary> categories() {
        return categories.findByActiveTrueOrderByNameAsc().stream()
                .map(category -> new CategorySummary(category.getId(), category.getName(), category.getRequiredMeasurements())).toList();
    }

    private static boolean notBlank(String value) { return value != null && !value.isBlank(); }
    private static String contains(String value) { return "%" + value.trim().toLowerCase(Locale.ROOT) + "%"; }
    public record CategorySummary(Long id, String name, List<String> requiredMeasurements) {}
}
