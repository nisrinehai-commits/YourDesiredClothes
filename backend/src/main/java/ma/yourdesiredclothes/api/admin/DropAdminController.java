package ma.yourdesiredclothes.api.admin;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/drops")
@PreAuthorize("hasRole('ADMIN')")
public class DropAdminController {
    private final DropAdminService drops;
    public DropAdminController(DropAdminService drops) { this.drops = drops; }
    @GetMapping public List<DropAdminResponse> list() { return drops.list(); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public DropAdminResponse create(@Valid @RequestBody DropAdminRequest request) { return drops.create(request); }
    @PutMapping("/{id}")
    public DropAdminResponse update(@PathVariable long id, @Valid @RequestBody DropAdminRequest request) { return drops.update(id, request); }
    @PostMapping("/{id}/publish")
    public DropAdminResponse publish(@PathVariable long id) { return drops.publishNow(id); }
    @PostMapping("/{id}/cancel-schedule")
    public DropAdminResponse cancel(@PathVariable long id) { return drops.cancelSchedule(id); }
}
