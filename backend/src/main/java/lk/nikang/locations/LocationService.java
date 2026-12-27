package lk.nikang.locations;

import java.util.Collection;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import lk.nikang.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class LocationService {

    private final TownRepository townRepository;

    public LocationService(TownRepository townRepository) {
        this.townRepository = townRepository;
    }

    public Optional<TownEntity> findTown(String codeOrName) {
        if (codeOrName == null || codeOrName.isBlank()) {
            return Optional.empty();
        }
        String trimmed = codeOrName.trim();
        return townRepository.findById(trimmed.toLowerCase(Locale.ROOT))
            .or(() -> townRepository.findByNameIgnoreCase(trimmed));
    }

    public Map<String, TownEntity> findTownsByCodes(Collection<String> codes) {
        if (codes == null || codes.isEmpty()) {
            return Map.of();
        }
        return townRepository.findAllById(codes).stream()
            .collect(Collectors.toMap(TownEntity::getCode, t -> t));
    }

    public TownEntity requireTown(String codeOrName) {
        return findTown(codeOrName)
            .orElseThrow(() -> new ResourceNotFoundException(
                "TOWN_NOT_FOUND",
                "Unknown town or district: " + codeOrName
            ));
    }
}
