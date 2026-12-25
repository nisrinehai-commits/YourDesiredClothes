package ma.yourdesiredclothes.api.account;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthenticationService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final CustomerAccountRepository accounts;
    private final RefreshSessionRepository sessions;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final long accessTokenSeconds;
    private final long refreshTokenSeconds;

    public AuthenticationService(CustomerAccountRepository accounts, RefreshSessionRepository sessions,
            PasswordEncoder passwordEncoder, JwtEncoder jwtEncoder,
            @Value("${app.security.access-token-seconds:900}") long accessTokenSeconds,
            @Value("${app.security.refresh-token-seconds:2592000}") long refreshTokenSeconds) {
        this.accounts = accounts;
        this.sessions = sessions;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.accessTokenSeconds = accessTokenSeconds;
        this.refreshTokenSeconds = refreshTokenSeconds;
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public TokenResponse login(LoginRequest request) {
        var account = accounts.findByEmailIgnoreCase(request.email().trim().toLowerCase(Locale.ROOT))
                .orElseThrow(this::invalidCredentials);
        Instant now = Instant.now();
        if (account.isLockedAt(now)) {
            throw new ResponseStatusException(HttpStatus.LOCKED, "Compte temporairement verrouillé. Réessayez dans 15 minutes.");
        }
        if (!passwordEncoder.matches(request.password(), getPasswordHash(account))) {
            account.recordFailedLogin(now);
            if (account.isLockedAt(now)) {
                throw new ResponseStatusException(HttpStatus.LOCKED, "Compte temporairement verrouillé. Réessayez dans 15 minutes.");
            }
            throw invalidCredentials();
        }
        account.recordSuccessfulLogin();
        return issueTokens(account, now);
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public TokenResponse refresh(RefreshRequest request) {
        String hash = hashToken(request.refreshToken());
        RefreshSession current = sessions.findByTokenHash(hash).orElseThrow(this::invalidRefresh);
        Instant now = Instant.now();
        if (!current.getExpiresAt().isAfter(now)) {
            sessions.delete(current);
            throw invalidRefresh();
        }
        CustomerAccount account = current.getAccount();
        sessions.delete(current);
        return issueTokens(account, now);
    }

    @Transactional
    public void logout(RefreshRequest request) {
        sessions.deleteByTokenHash(hashToken(request.refreshToken()));
    }

    private TokenResponse issueTokens(CustomerAccount account, Instant now) {
        Instant accessExpiry = now.plusSeconds(accessTokenSeconds);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("yourdesiredclothes-api")
                .issuedAt(now)
                .expiresAt(accessExpiry)
                .subject(account.getId().toString())
                .claim("role", account.getRole().name())
                .build();
        String accessToken = jwtEncoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        byte[] bytes = new byte[48];
        RANDOM.nextBytes(bytes);
        String refreshToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        sessions.save(new RefreshSession(account, hashToken(refreshToken), now.plusSeconds(refreshTokenSeconds)));
        return new TokenResponse(accessToken, refreshToken, "Bearer", accessTokenSeconds,
                account.getId(), account.getRole().name());
    }

    private String getPasswordHash(CustomerAccount account) {
        return account.getPasswordHash();
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    private ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou mot de passe incorrect.");
    }

    private ResponseStatusException invalidRefresh() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expirée. Connectez-vous à nouveau.");
    }
}
