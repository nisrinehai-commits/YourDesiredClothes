package ma.yourdesiredclothes.api.order;

import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {
    Optional<CustomerOrder> findByOrderNumberAndAccountId(String orderNumber, Long accountId);
    List<CustomerOrder> findAllByAccountIdOrderByCreatedAtDesc(Long accountId);
}
