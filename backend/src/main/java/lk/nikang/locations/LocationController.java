package lk.nikang.locations;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/locations")
public class LocationController {

    private final TownRepository townRepository;

    public LocationController(TownRepository townRepository) {
        this.townRepository = townRepository;
    }

    @GetMapping("/towns")
    public List<TownDto> listTowns() {
        return townRepository.findAllByOrderByNameAsc()
            .stream()
            .map(TownDto::from)
            .toList();
    }
}
