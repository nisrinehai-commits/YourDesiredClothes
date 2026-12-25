package ma.yourdesiredclothes.api.delivery;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeliveryZoneRepository extends JpaRepository<DeliveryZone, Long> {
    List<DeliveryZone> findByActiveTrue(Sort sort);
    boolean existsByCityIgnoreCase(String city);
}
