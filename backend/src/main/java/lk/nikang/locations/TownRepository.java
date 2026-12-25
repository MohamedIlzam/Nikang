package lk.nikang.locations;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TownRepository extends JpaRepository<TownEntity, String> {

    List<TownEntity> findAllByOrderByNameAsc();

    Optional<TownEntity> findByNameIgnoreCase(String name);
}
