package ma.yourdesiredclothes.api.order;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {
    private final OrderService orders;
    public OrderController(OrderService orders) { this.orders = orders; }
    @PostMapping
    public OrderResponse create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody OrderRequest request) {
        return orders.create(Long.parseLong(jwt.getSubject()), request);
    }
    @GetMapping("/{orderNumber}")
    public OrderResponse get(@AuthenticationPrincipal Jwt jwt, @PathVariable String orderNumber) {
        return orders.get(Long.parseLong(jwt.getSubject()), orderNumber);
    }
    @GetMapping
    public List<OrderResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return orders.list(Long.parseLong(jwt.getSubject()));
    }
}
