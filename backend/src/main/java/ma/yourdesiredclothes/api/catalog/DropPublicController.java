package ma.yourdesiredclothes.api.catalog;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/drops")
public class DropPublicController {
    private final DropPublicService drops;
    public DropPublicController(DropPublicService drops) { this.drops = drops; }
    @GetMapping("/latest/products")
    public DropFeed latest() { return drops.latest(); }
    @GetMapping("/next")
    public DropFeed.DropSummary next() { return drops.nextScheduled(); }
}
