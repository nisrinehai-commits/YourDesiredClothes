package ma.yourdesiredclothes.api.admin;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/products")
@PreAuthorize("hasRole('ADMIN')")
public class ProductAdminController {
    private final ProductAdminService products;
    public ProductAdminController(ProductAdminService products) { this.products = products; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductAdminResponse create(@Valid @RequestBody ProductAdminRequest request) { return products.create(request); }

    @GetMapping
    public List<ProductAdminResponse> list() { return products.list(); }

    @GetMapping("/{id}")
    public ProductAdminResponse get(@PathVariable long id) { return products.get(id); }

    @PutMapping("/{id}")
    public ProductAdminResponse update(@PathVariable long id, @Valid @RequestBody ProductAdminRequest request) {
        return products.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void archive(@PathVariable long id) { products.archive(id); }
}
