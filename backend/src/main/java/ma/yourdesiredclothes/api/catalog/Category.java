package ma.yourdesiredclothes.api.catalog;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "category")
public class Category {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true, length = 80)
    private String name;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "required_measurements", nullable = false, columnDefinition = "jsonb")
    private List<String> requiredMeasurements;
    @Column(nullable = false)
    private boolean active;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
    protected Category() {}
    public Long getId() { return id; }
    public String getName() { return name; }
    public List<String> getRequiredMeasurements() { return requiredMeasurements; }
    public boolean isActive() { return active; }
}
