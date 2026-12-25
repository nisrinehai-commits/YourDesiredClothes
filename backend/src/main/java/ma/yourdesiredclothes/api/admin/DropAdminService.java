package ma.yourdesiredclothes.api.admin;

import java.time.Instant;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import ma.yourdesiredclothes.api.catalog.DropStatus;
import ma.yourdesiredclothes.api.catalog.Product;
import ma.yourdesiredclothes.api.catalog.ProductDrop;
import ma.yourdesiredclothes.api.catalog.ProductDropRepository;
import ma.yourdesiredclothes.api.catalog.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DropAdminService {
    private static final ZoneId STORE_ZONE = ZoneId.of("Africa/Casablanca");
    private final ProductDropRepository drops;
    private final ProductRepository products;

    public DropAdminService(ProductDropRepository drops, ProductRepository products) {
        this.drops = drops;
        this.products = products;
    }

    @Transactional(readOnly = true)
    public List<DropAdminResponse> list() {
        return drops.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(drop -> DropAdminResponse.from(drop, products)).toList();
    }

    @Transactional
    public DropAdminResponse create(DropAdminRequest request) {
        ProductDrop drop = drops.save(ProductDrop.draft(request.title().trim()));
        assign(drop, request.productIds());
        scheduleIfRequested(drop, request.publicationAt());
        return DropAdminResponse.from(drop, products);
    }

    @Transactional
    public DropAdminResponse update(long id, DropAdminRequest request) {
        ProductDrop drop = find(id);
        Instant now = Instant.now();
        if (drop.getStatus() == DropStatus.PLANNED && !drop.getPublicationAt().isAfter(now)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un drop devenu public ne peut plus être modifié.");
        }
        if (drop.getStatus() == DropStatus.PUBLISHED && request.publicationAt() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un drop déjà publié ne peut pas être replanifié.");
        }
        drop.update(request.title().trim());
        assign(drop, request.productIds());
        if (request.publicationAt() != null) scheduleIfRequested(drop, request.publicationAt());
        else if (drop.getStatus() == DropStatus.PLANNED) drop.cancelSchedule();
        return DropAdminResponse.from(drop, products);
    }

    @Transactional
    public DropAdminResponse publishNow(long id) {
        ProductDrop drop = find(id);
        if (products.findByDropId(id).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ajoute au moins une pièce au drop avant de le publier.");
        }
        drop.publishNow(Instant.now());
        return DropAdminResponse.from(drop, products);
    }

    @Transactional
    public DropAdminResponse cancelSchedule(long id) {
        ProductDrop drop = find(id);
        if (drop.getStatus() != DropStatus.PLANNED || !drop.getPublicationAt().isAfter(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Seule une publication future peut être annulée.");
        }
        drop.cancelSchedule();
        return DropAdminResponse.from(drop, products);
    }

    private void scheduleIfRequested(ProductDrop drop, java.time.LocalDateTime localDateTime) {
        List<Product> assigned = products.findByDropId(drop.getId());
        if (assigned.stream().noneMatch(product -> product.getStatus() != ma.yourdesiredclothes.api.catalog.ProductStatus.DRAFT
                && product.getStatus() != ma.yourdesiredclothes.api.catalog.ProductStatus.ARCHIVED)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ajoute au moins une pièce publiable avant de planifier le drop.");
        }
        Instant at = localDateTime.atZone(STORE_ZONE).toInstant();
        if (!at.isAfter(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La date du drop doit être dans le futur.");
        }
        drop.schedule(at);
    }

    private void assign(ProductDrop drop, List<Long> requestedIds) {
        List<Long> ids = requestedIds == null ? List.of() : requestedIds;
        if (new HashSet<>(ids).size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une pièce ne peut être ajoutée deux fois.");
        }
        List<Product> selected = products.findAllById(ids);
        if (selected.size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une ou plusieurs pièces sont introuvables.");
        }
        Set<Long> selectedIds = new HashSet<>(ids);
        for (Product current : products.findByDropId(drop.getId())) {
            if (!selectedIds.contains(current.getId())) current.setDrop(null);
        }
        for (Product product : selected) {
            boolean alreadyPublic = product.getDrop() != null && (product.getDrop().getStatus() == DropStatus.PUBLISHED
                    || product.getDrop().getStatus() == DropStatus.PLANNED
                            && !product.getDrop().getPublicationAt().isAfter(Instant.now()));
            if (product.getDrop() != null && !product.getDrop().getId().equals(drop.getId()) && alreadyPublic) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Une pièce d’un drop déjà publié ne peut pas être déplacée.");
            }
            product.setDrop(drop);
        }
    }

    private ProductDrop find(long id) {
        return drops.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Drop introuvable."));
    }
}
