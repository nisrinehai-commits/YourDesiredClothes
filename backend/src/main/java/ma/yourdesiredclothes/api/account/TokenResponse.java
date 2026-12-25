package ma.yourdesiredclothes.api.account;

public record TokenResponse(String accessToken, String refreshToken, String tokenType,
        long expiresInSeconds, Long accountId, String role) {}
