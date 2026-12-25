package ma.yourdesiredclothes.api.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;

@Entity
@Table(name = "product_drop")
public class ProductDrop {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 160)
    private String title;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DropStatus status;
    @Column(name = "publication_at")
    private Instant publicationAt;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
    @Version
    private Long version;

    protected ProductDrop() {}
    public static ProductDrop draft(String title) {
        ProductDrop drop = new ProductDrop();
        drop.title = title;
        drop.status = DropStatus.DRAFT;
        drop.createdAt = Instant.now();
        return drop;
    }
    public void update(String title) { this.title = title; }
    public void schedule(Instant at) { this.publicationAt = at; this.status = DropStatus.PLANNED; }
    public void publishNow(Instant now) { this.publicationAt = now; this.status = DropStatus.PUBLISHED; }
    public void cancelSchedule() { this.publicationAt = null; this.status = DropStatus.DRAFT; }
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public DropStatus getStatus() { return status; }
    public Instant getPublicationAt() { return publicationAt; }
    public Instant getCreatedAt() { return createdAt; }
}
