package ma.yourdesiredclothes.api.account;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerAccountRepository extends JpaRepository<CustomerAccount, Long> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByPhone(String phone);
    Optional<CustomerAccount> findByEmailIgnoreCase(String email);
}
