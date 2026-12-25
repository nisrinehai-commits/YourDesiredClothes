package ma.yourdesiredclothes.api.account;

public record AccountProfileResponse(long id, String fullName, String email, String phone, String role) {
    static AccountProfileResponse from(CustomerAccount account) {
        return new AccountProfileResponse(account.getId(), account.getFullName(), account.getEmail(),
                account.getPhone(), account.getRole().name());
    }
}
