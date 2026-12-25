package ma.yourdesiredclothes.api.order;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import ma.yourdesiredclothes.api.catalog.Product;

@Entity
@Table(name = "order_item")
public class OrderItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private CustomerOrder order;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    @Column(name = "title_snapshot", nullable = false, length = 180)
    private String title;
    @Column(name = "brand_snapshot", nullable = false, length = 100)
    private String brand;
    @Column(name = "size_snapshot", nullable = false, length = 30)
    private String size;
    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;
    protected OrderItem() {}
    public OrderItem(CustomerOrder order, Product product) {
        this.order = order;
        this.product = product;
        this.title = product.getTitle();
        this.brand = product.getBrand();
        this.size = product.getLabelSize();
        this.unitPrice = product.getPrice();
    }
    public String getTitle() { return title; }
    public String getBrand() { return brand; }
    public String getSize() { return size; }
    public BigDecimal getUnitPrice() { return unitPrice; }
}
