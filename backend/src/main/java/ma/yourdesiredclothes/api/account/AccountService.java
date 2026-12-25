package ma.yourdesiredclothes.api.account;

import java.time.Instant;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AccountService {
    private static final Pattern MOROCCAN_PHONE = Pattern.compile("^(?:\\+212|00212|0)([567])\\d{8}$");
    private final CustomerAccountRepository accounts;
    private final PasswordEncoder passwordEncoder;
    private final String termsVersion;
    private final String privacyVersion;

    public AccountService(CustomerAccountRepository accounts, PasswordEncoder passwordEncoder,
            @Value("${app.legal.terms-version:CGV-v0.1}") String termsVersion,
            @Value("${app.legal.privacy-version:privacy-v1}") String privacyVersion) {
        this.accounts = accounts;
        this.passwordEncoder = passwordEncoder;
        this.termsVersion = termsVersion;
        this.privacyVersion = privacyVersion;
    }

    public RegistrationResponse register(RegistrationRequest request) {
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Le mot de passe ne peut pas dépasser 72 octets en UTF-8.");
        }
        if (!request.termsAccepted() || !request.privacyAccepted()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "L’acceptation des CGV et de la politique de confidentialité est obligatoire.");
        }
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (accounts.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette adresse e-mail est déjà utilisée.");
        }
        String phone = normalizePhone(request.phone());
        if (accounts.existsByPhone(phone)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce numéro de téléphone est déjà utilisé.");
        }
        Instant acceptedAt = Instant.now();
        CustomerAccount account = accounts.save(new CustomerAccount(request.fullName().trim(), email, phone,
                passwordEncoder.encode(request.password()), acceptedAt, termsVersion, privacyVersion));
        return RegistrationResponse.from(account);
    }

    public AccountProfileResponse profile(long accountId) {
        CustomerAccount account = accounts.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Compte introuvable."));
        return AccountProfileResponse.from(account);
    }

    private String normalizePhone(String input) {
        String phone = input.replaceAll("[\\s()-]", "");
        var matcher = MOROCCAN_PHONE.matcher(phone);
        if (!matcher.matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Saisissez un numéro mobile marocain valide (06, 07, +2126 ou +2127).");
        }
        return "+212" + matcher.group(1) + phone.substring(phone.length() - 8);
    }
}
