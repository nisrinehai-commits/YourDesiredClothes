package ma.yourdesiredclothes.api.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import ma.yourdesiredclothes.api.account.CustomerAccount;
import ma.yourdesiredclothes.api.account.CustomerAccountRepository;
import ma.yourdesiredclothes.api.catalog.Product;
import ma.yourdesiredclothes.api.catalog.ProductRepository;
import ma.yourdesiredclothes.api.catalog.ProductStatus;
import ma.yourdesiredclothes.api.delivery.DeliveryZone;
import ma.yourdesiredclothes.api.delivery.DeliveryZoneRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private final CustomerAccountRepository accounts;
    private final ProductRepository products;
    private final DeliveryZoneRepository zones;
    private final CustomerOrderRepository orders;
    private final OrderItemRepository orderItems;
    private final String cgvVersion;
    private final int freeFromItemCount;
    private final int discountedDeliveryItemCount;
    private final BigDecimal freeDeliverySubtotal;

    public OrderService(CustomerAccountRepository accounts, ProductRepository products,
            DeliveryZoneRepository zones, CustomerOrderRepository orders, OrderItemRepository orderItems,
            @Value("${app.legal.terms-version:CGV-v0.1}") String cgvVersion,
            @Value("${app.shipping.free-from-item-count:3}") int freeFromItemCount,
            @Value("${app.shipping.discounted-delivery-item-count:2}") int discountedDeliveryItemCount,
            @Value("${app.shipping.free-delivery-subtotal:300}") BigDecimal freeDeliverySubtotal) {
        this.accounts = accounts;
        this.products = products;
        this.zones = zones;
        this.orders = orders;
        this.orderItems = orderItems;
        this.cgvVersion = cgvVersion;
        this.freeFromItemCount = freeFromItemCount;
        this.discountedDeliveryItemCount = discountedDeliveryItemCount;
        this.freeDeliverySubtotal = freeDeliverySubtotal;
    }

    @Transactional
    public OrderResponse create(long accountId, OrderRequest request) {
        if (!request.cgvAccepted()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L’acceptation des CGV est obligatoire pour commander.");
        }
        if (new HashSet<>(request.productIds()).size() != request.productIds().size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une pièce ne peut apparaître qu’une fois dans la commande.");
        }
        CustomerAccount account = accounts.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Compte introuvable."));
        DeliveryZone zone = zones.findByActiveTrue(org.springframework.data.domain.Sort.unsorted()).stream()
                .filter(item -> item.getCity().equalsIgnoreCase(request.city().trim()))
                .findFirst().orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cette ville n’est pas desservie."));

        List<Long> lockOrder = request.productIds().stream().sorted().toList();
        Map<Long, Product> locked = new HashMap<>();
        for (Long id : lockOrder) {
            Product product = products.findByIdForUpdate(id).orElseThrow(this::unavailable);
            if (product.getStatus() != ProductStatus.AVAILABLE || !product.isPublicAt(Instant.now())) throw unavailable();
            locked.put(id, product);
        }
        List<Product> selected = request.productIds().stream().map(locked::get).toList();
        BigDecimal subtotal = selected.stream().map(Product::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
        int count = selected.size();
        boolean freeDelivery = count >= freeFromItemCount
                || count >= discountedDeliveryItemCount && subtotal.compareTo(freeDeliverySubtotal) >= 0;
        BigDecimal customerFee = freeDelivery ? BigDecimal.ZERO : zone.getCustomerFee();
        BigDecimal total = subtotal.add(customerFee);
        Instant now = Instant.now();
        CustomerOrder order = CustomerOrder.create(account, zone.getCity(), request.address().trim(),
                request.addressComplement() == null || request.addressComplement().isBlank() ? null : request.addressComplement().trim(),
                subtotal, zone.getProviderCost(), customerFee, total, zone.getDaysMin(), zone.getDaysMax(), cgvVersion, now);
        order.setOrderNumber("YDC-" + java.time.Year.now().getValue() + "-"
                + java.util.UUID.randomUUID().toString().substring(0, 8).toUpperCase(java.util.Locale.ROOT));
        order = orders.saveAndFlush(order);
        List<OrderItem> snapshots = new ArrayList<>();
        for (Product product : selected) {
            snapshots.add(new OrderItem(order, product));
            product.setStatus(ProductStatus.RESERVED);
        }
        orderItems.saveAll(snapshots);
        return OrderResponse.from(order, snapshots);
    }

    @Transactional(readOnly = true)
    public OrderResponse get(long accountId, String orderNumber) {
        CustomerOrder order = orders.findByOrderNumberAndAccountId(orderNumber, accountId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commande introuvable."));
        return OrderResponse.from(order, orderItems.findByOrderId(order.getId()));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> list(long accountId) {
        return orders.findAllByAccountIdOrderByCreatedAtDesc(accountId).stream()
                .map(order -> OrderResponse.from(order, orderItems.findByOrderId(order.getId())))
                .toList();
    }

    private ResponseStatusException unavailable() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Cette pièce vient d’être réservée ou n’est plus disponible.");
    }
}
