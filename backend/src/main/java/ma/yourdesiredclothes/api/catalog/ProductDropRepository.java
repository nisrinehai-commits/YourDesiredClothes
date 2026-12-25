package ma.yourdesiredclothes.api.catalog;

import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductDropRepository extends JpaRepository<ProductDrop, Long> {
    @Query(value = "SELECT * FROM product_drop WHERE status = 'PUBLISHED' OR (status = 'PLANNED' AND publication_at <= :now) ORDER BY publication_at DESC, id DESC LIMIT 1", nativeQuery = true)
    Optional<ProductDrop> findLatestPublic(@Param("now") Instant now);
    @Query(value = "SELECT * FROM product_drop WHERE status = 'PLANNED' AND publication_at > :now ORDER BY publication_at ASC, id ASC LIMIT 1", nativeQuery = true)
    Optional<ProductDrop> findNextScheduled(@Param("now") Instant now);
}
