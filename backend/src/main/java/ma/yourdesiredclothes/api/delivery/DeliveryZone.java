package ma.yourdesiredclothes.api.delivery;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "delivery_zone")
public class DeliveryZone {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true, length = 100)
    private String city;
    @Column(name = "provider_cost", nullable = false, precision = 10, scale = 2)
    private BigDecimal providerCost;
    @Column(name = "customer_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal customerFee;
    @Column(name = "days_min", nullable = false)
    private short daysMin;
    @Column(name = "days_max", nullable = false)
    private short daysMax;
    @Column(nullable = false)
    private boolean active;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
    @Version
    private Long version;

    protected DeliveryZone() {}
    public static DeliveryZone create(String city, BigDecimal providerCost, BigDecimal customerFee,
            short daysMin, short daysMax, boolean active) {
        DeliveryZone zone = new DeliveryZone();
        zone.update(city, providerCost, customerFee, daysMin, daysMax, active);
        zone.createdAt = Instant.now();
        return zone;
    }
    public void update(String city, BigDecimal providerCost, BigDecimal customerFee,
            short daysMin, short daysMax, boolean active) {
        this.city = city;
        this.providerCost = providerCost;
        this.customerFee = customerFee;
        this.daysMin = daysMin;
        this.daysMax = daysMax;
        this.active = active;
    }
    public Long getId() { return id; }
    public String getCity() { return city; }
    public BigDecimal getProviderCost() { return providerCost; }
    public BigDecimal getCustomerFee() { return customerFee; }
    public short getDaysMin() { return daysMin; }
    public short getDaysMax() { return daysMax; }
    public boolean isActive() { return active; }
    public Instant getCreatedAt() { return createdAt; }
}
