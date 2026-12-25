package ma.yourdesiredclothes.api.order;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record OrderRequest(@NotEmpty @Size(max = 20) List<Long> productIds,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 500) String address,
        @Size(max = 300) String addressComplement,
        boolean cgvAccepted) {}
