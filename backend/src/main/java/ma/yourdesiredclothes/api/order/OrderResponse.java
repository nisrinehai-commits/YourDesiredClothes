package ma.yourdesiredclothes.api.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(String orderNumber, String status, String fullName, String phone,
        String city, String address, String addressComplement, List<OrderItemResponse> items,
        BigDecimal itemSubtotal, BigDecimal customerDeliveryFee, BigDecimal total,
        short deliveryDaysMin, short deliveryDaysMax, String paymentMethod, Instant createdAt) {
    static OrderResponse from(CustomerOrder order, List<OrderItem> items) {
        return new OrderResponse(order.getOrderNumber(), order.getStatus().name(), order.getFullName(),
                order.getPhone(), order.getCity(), order.getAddress(), order.getAddressComplement(),
                items.stream().map(OrderItemResponse::from).toList(), order.getItemSubtotal(),
                order.getCustomerDeliveryFee(), order.getTotal(), order.getDeliveryDaysMin(),
                order.getDeliveryDaysMax(), "COD", order.getCreatedAt());
    }
}
