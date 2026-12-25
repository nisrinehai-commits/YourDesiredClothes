package ma.yourdesiredclothes.api.account;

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
@Table(name = "customer_account")
public class CustomerAccount {
    public enum Role { CUSTOMER, ADMIN }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;
    @Column(nullable = false, unique = true, length = 254)
    private String email;
    @Column(nullable = false, unique = true, length = 20)
    private String phone;
    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Role role = Role.CUSTOMER;
    @Column(name = "terms_accepted_at", nullable = false)
    private Instant termsAcceptedAt;
    @Column(name = "terms_version", nullable = false, length = 30)
    private String termsVersion;
    @Column(name = "privacy_accepted_at", nullable = false)
    private Instant privacyAcceptedAt;
    @Column(name = "privacy_version", nullable = false, length = 30)
    private String privacyVersion;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
    @Column(name = "failed_login_attempts", nullable = false)
    private int failedLoginAttempts;
    @Column(name = "locked_until")
    private Instant lockedUntil;
    @Version
    private Long version;

    protected CustomerAccount() {}

    public CustomerAccount(String fullName, String email, String phone, String passwordHash,
            Instant acceptedAt, String termsVersion, String privacyVersion) {
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.passwordHash = passwordHash;
        this.termsAcceptedAt = acceptedAt;
        this.termsVersion = termsVersion;
        this.privacyAcceptedAt = acceptedAt;
        this.privacyVersion = privacyVersion;
        this.createdAt = acceptedAt;
    }

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getPasswordHash() { return passwordHash; }
    public Role getRole() { return role; }
    public Instant getCreatedAt() { return createdAt; }
    public boolean isLockedAt(Instant now) { return lockedUntil != null && lockedUntil.isAfter(now); }
    public void recordFailedLogin(Instant now) {
        failedLoginAttempts++;
        if (failedLoginAttempts >= 5) {
            lockedUntil = now.plusSeconds(15 * 60);
            failedLoginAttempts = 0;
        }
    }
    public void recordSuccessfulLogin() { failedLoginAttempts = 0; lockedUntil = null; }
}
