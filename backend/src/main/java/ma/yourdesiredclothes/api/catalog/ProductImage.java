package ma.yourdesiredclothes.api.catalog;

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

@Entity
@Table(name = "product_image")
public class ProductImage {
    public enum Type { FLAT, DETAIL, WORN }
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    @Column(nullable = false, columnDefinition = "text")
    private String url;
    @Enumerated(EnumType.STRING)
    @Column(name = "image_type", nullable = false, length = 20)
    private Type type;
    @Column(nullable = false)
    private short position;
    protected ProductImage() {}
    public ProductImage(Product product, String url, Type type, short position) {
        this.product = product;
        this.url = url;
        this.type = type;
        this.position = position;
    }
    public String getUrl() { return url; }
    public Type getType() { return type; }
    public short getPosition() { return position; }
}
