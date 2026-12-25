package ma.yourdesiredclothes.api.catalog;

import jakarta.persistence.CascadeType;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "product")
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "drop_id")
    private ProductDrop drop;
    @Column(nullable = false, length = 180)
    private String title;
    @Column(nullable = false, columnDefinition = "text")
    private String description;
    @Column(nullable = false, length = 100)
    private String brand;
    @Column(name = "label_size", nullable = false, length = 30)
    private String labelSize;
    @Column(nullable = false, length = 80)
    private String color;
    @Column(nullable = false, length = 120)
    private String material;
    @Column(name = "condition_rating", nullable = false)
    private short conditionRating;
    @Column(name = "defects_text", nullable = false, columnDefinition = "text")
    private String defectsText;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private Map<String, BigDecimal> measurements;
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    @Column(name = "previous_price", precision = 10, scale = 2)
    private BigDecimal previousPrice;
    @Column(name = "price_floor", nullable = false, precision = 10, scale = 2)
    private BigDecimal priceFloor;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProductStatus status;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
    @Version
    private Long version;
    @OneToMany(mappedBy = "product", fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<ProductImage> images = new ArrayList<>();
    protected Product() {}
    public static Product draft() { return new Product(); }
    public Long getId() { return id; }
    public Category getCategory() { return category; }
    public ProductDrop getDrop() { return drop; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getBrand() { return brand; }
    public String getLabelSize() { return labelSize; }
    public String getColor() { return color; }
    public String getMaterial() { return material; }
    public short getConditionRating() { return conditionRating; }
    public String getDefectsText() { return defectsText; }
    public Map<String, BigDecimal> getMeasurements() { return measurements; }
    public BigDecimal getPrice() { return price; }
    public BigDecimal getPreviousPrice() { return previousPrice; }
    public ProductStatus getStatus() { return status; }
    public BigDecimal getPriceFloor() { return priceFloor; }
    public Instant getCreatedAt() { return createdAt; }
    public List<ProductImage> getImages() { return images; }

    public void update(Category category, String title, String description, String brand, String labelSize,
            String color, String material, short conditionRating, String defectsText,
            Map<String, BigDecimal> measurements, BigDecimal price, BigDecimal previousPrice,
            BigDecimal priceFloor, ProductStatus status, List<ProductImage> newImages) {
        this.category = category;
        this.title = title;
        this.description = description;
        this.brand = brand;
        this.labelSize = labelSize;
        this.color = color;
        this.material = material;
        this.conditionRating = conditionRating;
        this.defectsText = defectsText;
        this.measurements = measurements;
        this.price = price;
        this.previousPrice = previousPrice;
        this.priceFloor = priceFloor;
        this.status = status;
        if (this.createdAt == null) this.createdAt = Instant.now();
        this.images.clear();
        this.images.addAll(newImages);
    }

    public void setStatus(ProductStatus status) { this.status = status; }
    public void setDrop(ProductDrop drop) { this.drop = drop; }
    public boolean isPublicAt(Instant now) {
        if (status == ProductStatus.DRAFT || status == ProductStatus.ARCHIVED) return false;
        return drop == null || drop.getStatus() == DropStatus.PUBLISHED
                || drop.getStatus() == DropStatus.PLANNED && !drop.getPublicationAt().isAfter(now);
    }
}
