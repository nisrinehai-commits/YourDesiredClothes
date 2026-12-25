package ma.yourdesiredclothes.api.account;

public record RegistrationResponse(Long id, String fullName, String email, String phone, String role) {
    static RegistrationResponse from(CustomerAccount account) {
        return new RegistrationResponse(account.getId(), account.getFullName(), account.getEmail(),
                account.getPhone(), account.getRole().name());
    }
}
