package ma.yourdesiredclothes.api.admin;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CloudinaryImageStorage {
    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;
    private final RestClient restClient = RestClient.create();

    public CloudinaryImageStorage(@Value("${app.cloudinary.cloud-name:}") String cloudName,
            @Value("${app.cloudinary.api-key:}") String apiKey,
            @Value("${app.cloudinary.api-secret:}") String apiSecret) {
        this.cloudName = cloudName;
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
    }

    public String upload(MultipartFile file) {
        if (cloudName.isBlank() || apiKey.isBlank() || apiSecret.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Le stockage d’images n’est pas configuré.");
        }
        long timestamp = Instant.now().getEpochSecond();
        MultiValueMap<String, Object> form = new LinkedMultiValueMap<>();
        form.add("file", filePart(file));
        form.add("timestamp", Long.toString(timestamp));
        form.add("api_key", apiKey);
        form.add("signature", sign("timestamp=" + timestamp));
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restClient.post()
                    .uri("https://api.cloudinary.com/v1_1/{cloudName}/image/upload", cloudName)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(form)
                    .retrieve().body(Map.class);
            Object secureUrl = response == null ? null : response.get("secure_url");
            if (secureUrl instanceof String url && url.startsWith("https://")) return url;
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Le service d’images n’a pas renvoyé d’adresse valide.");
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "L’envoi de la photo a échoué. Réessayez.");
        }
    }

    private HttpEntity<ByteArrayResource> filePart(MultipartFile file) {
        try {
            ByteArrayResource resource = new ByteArrayResource(file.getBytes()) {
                @Override public String getFilename() {
                    String name = file.getOriginalFilename();
                    return name == null ? "product-image" : name.replaceAll("[^A-Za-z0-9._-]", "_");
                }
            };
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType(file.getContentType()));
            return new HttpEntity<>(resource, headers);
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Impossible de lire la photo envoyée.");
        }
    }

    private String sign(String message) {
        try {
            var digest = java.security.MessageDigest.getInstance("SHA-1");
            return HexFormat.of().formatHex(digest.digest((message + apiSecret).getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException exception) {
            throw new IllegalStateException("Unable to sign image upload request", exception);
        }
    }
}
