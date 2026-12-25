package ma.yourdesiredclothes.api.admin;

import java.math.BigDecimal;
import java.net.URI;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import java.util.List;
import ma.yourdesiredclothes.api.catalog.Category;
import ma.yourdesiredclothes.api.catalog.CategoryRepository;
import ma.yourdesiredclothes.api.catalog.Product;
import ma.yourdesiredclothes.api.catalog.ProductImage;
import ma.yourdesiredclothes.api.catalog.ProductRepository;
import ma.yourdesiredclothes.api.catalog.ProductStatus;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProductAdminService {
    private final ProductRepository products;
    private final CategoryRepository categories;

    public ProductAdminService(ProductRepository products, CategoryRepository categories) {
        this.products = products;
        this.categories = categories;
    }

    @Transactional
    public ProductAdminResponse create(ProductAdminRequest request) {
        return save(Product.draft(), request);
    }

    @Transactional
    public ProductAdminResponse update(long id, ProductAdminRequest request) {
        Product product = find(id);
        return save(product, request);
    }

    @Transactional(readOnly = true)
    public ProductAdminResponse get(long id) { return ProductAdminResponse.from(find(id)); }

    @Transactional(readOnly = true)
    public List<ProductAdminResponse> list() {
        return products.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(ProductAdminResponse::from).toList();
    }

    @Transactional
    public void archive(long id) { find(id).setStatus(ProductStatus.ARCHIVED); }

    private ProductAdminResponse save(Product product, ProductAdminRequest request) {
        Category category = categories.findById(request.categoryId())
                .filter(Category::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Catégorie inconnue ou inactive."));
        ProductStatus status = request.status() == null ? ProductStatus.DRAFT : request.status();
        if (status == ProductStatus.ARCHIVED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Utilisez l’action Archiver pour ce statut.");
        }
        validatePrice(request.price(), request.previousPrice(), request.priceFloor());
        validateImages(request, status);
        validateMeasurements(request, category, status);
        var images = new ArrayList<ProductImage>();
        Set<String> uniqueUrls = new HashSet<>();
        short position = 0;
        for (ProductImageInput input : request.images()) {
            URI uri;
            try { uri = URI.create(input.url().trim()); }
            catch (IllegalArgumentException exception) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Adresse d’image invalide.");
            }
            if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Les images doivent utiliser une adresse HTTPS.");
            }
            if (!uniqueUrls.add(uri.toString())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une image ne peut être ajoutée deux fois.");
            }
            images.add(new ProductImage(product, uri.toString(), input.type(), position++));
        }
        product.update(category, request.title().trim(), request.description().trim(), request.brand().trim(),
                request.labelSize().trim(), request.color().trim(), request.material().trim(),
                request.conditionRating(), request.defectsText().trim(), request.measurements(), request.price(),
                request.previousPrice(), request.priceFloor(), status, images);
        return ProductAdminResponse.from(products.save(product));
    }

    private void validatePrice(BigDecimal price, BigDecimal previousPrice, BigDecimal floor) {
        if (floor.compareTo(price) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le prix public doit être au moins égal au prix plancher.");
        }
        if (previousPrice != null && previousPrice.compareTo(price) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L’ancien prix doit être supérieur au prix actuel.");
        }
    }

    private void validateImages(ProductAdminRequest request, ProductStatus status) {
        if (status != ProductStatus.DRAFT && request.images().stream().noneMatch(image -> image.type() == ProductImage.Type.FLAT)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une pièce publiée doit avoir au moins une photo à plat.");
        }
    }

    private void validateMeasurements(ProductAdminRequest request, Category category, ProductStatus status) {
        for (var entry : request.measurements().entrySet()) {
            if (entry.getValue() == null || entry.getValue().compareTo(BigDecimal.ZERO) < 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Les mesures doivent être des valeurs positives en centimètres.");
            }
        }
        if (status != ProductStatus.DRAFT) {
            for (String required : category.getRequiredMeasurements()) {
                if (!request.measurements().containsKey(required)) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mesure obligatoire manquante : " + required);
                }
            }
        }
    }

    private Product find(long id) {
        return products.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pièce introuvable."));
    }
}
