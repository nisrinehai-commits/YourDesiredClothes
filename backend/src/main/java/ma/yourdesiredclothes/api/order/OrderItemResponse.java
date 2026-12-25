package ma.yourdesiredclothes.api.order;

import java.math.BigDecimal;

public record OrderItemResponse(String title, String brand, String size, BigDecimal unitPrice) {
    static OrderItemResponse from(OrderItem item) {
        return new OrderItemResponse(item.getTitle(), item.getBrand(), item.getSize(), item.getUnitPrice());
    }
}
