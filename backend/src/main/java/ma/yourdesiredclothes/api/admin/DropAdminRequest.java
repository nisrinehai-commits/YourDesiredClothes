package ma.yourdesiredclothes.api.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public record DropAdminRequest(@NotBlank @Size(max = 160) String title,
        @Size(max = 200) List<Long> productIds, LocalDateTime publicationAt) {}
