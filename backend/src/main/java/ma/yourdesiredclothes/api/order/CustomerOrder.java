package ma.yourdesiredclothes.api.order;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;
import ma.yourdesiredclothes.api.account.CustomerAccount;

@Entity
@Table(name = "customer_order")
public class CustomerOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "order_number", nullable = false, unique = true, length = 30)
    private String orderNumber;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "account_id", nullable = false)
    private CustomerAccount account;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private OrderStatus status = OrderStatus.EN_ATTENTE;
    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;
    @Column(nullable = false, length = 20)
    private String phone;
    @Column(nullable = false, length = 100)
    private String city;
    @Column(nullable = false, columnDefinition = "text")
    private String address;
    @Column(name = "address_complement", columnDefinition = "text")
    private String addressComplement;
    @Column(name = "item_subtotal", nullable = false, precision = 10, scale = 2)
    private BigDecimal itemSubtotal;
    @Column(name = "provider_cost", nullable = false, precision = 10, scale = 2)
    private BigDecimal providerCost;
    @Column(name = "customer_delivery_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal customerDeliveryFee;
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;
    @Column(name = "delivery_days_min", nullable = false)
    private short deliveryDaysMin;
    @Column(name = "delivery_days_max", nullable = false)
    private short deliveryDaysMax;
    @Column(name = "cgv_version", nullable = false, length = 30)
    private String cgvVersion;
    @Column(name = "cgv_accepted_at", nullable = false)
    private Instant cgvAcceptedAt;
    @Column(name = "payment_method", nullable = false, length = 20)
    private String paymentMethod = "COD";
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
    @Version
    private Long version;

    protected CustomerOrder() {}
    public static CustomerOrder create(CustomerAccount account, String city, String address, String complement,
            BigDecimal itemSubtotal, BigDecimal providerCost, BigDecimal customerFee, BigDecimal total,
            short daysMin, short daysMax, String cgvVersion, Instant now) {
        CustomerOrder order = new CustomerOrder();
        order.account = account;
        order.fullName = account.getFullName();
        order.phone = account.getPhone();
        order.city = city;
        order.address = address;
        order.addressComplement = complement;
        order.itemSubtotal = itemSubtotal;
        order.providerCost = providerCost;
        order.customerDeliveryFee = customerFee;
        order.total = total;
        order.deliveryDaysMin = daysMin;
        order.deliveryDaysMax = daysMax;
        order.cgvVersion = cgvVersion;
        order.cgvAcceptedAt = now;
        order.createdAt = now;
        order.updatedAt = now;
        return order;
    }
    public void setOrderNumber(String number) { this.orderNumber = number; }
    public Long getId() { return id; }
    public String getOrderNumber() { return orderNumber; }
    public OrderStatus getStatus() { return status; }
    public String getFullName() { return fullName; }
    public String getPhone() { return phone; }
    public String getCity() { return city; }
    public String getAddress() { return address; }
    public String getAddressComplement() { return addressComplement; }
    public BigDecimal getItemSubtotal() { return itemSubtotal; }
    public BigDecimal getProviderCost() { return providerCost; }
    public BigDecimal getCustomerDeliveryFee() { return customerDeliveryFee; }
    public BigDecimal getTotal() { return total; }
    public short getDeliveryDaysMin() { return deliveryDaysMin; }
    public short getDeliveryDaysMax() { return deliveryDaysMax; }
    public Instant getCreatedAt() { return createdAt; }
}
