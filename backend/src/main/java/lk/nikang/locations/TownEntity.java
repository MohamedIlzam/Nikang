package lk.nikang.locations;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import org.locationtech.jts.geom.Point;

@Entity
@Table(name = "towns")
public class TownEntity {

    @Id
    @Column(name = "code", length = 48, nullable = false)
    private String code;

    @Column(name = "name", length = 80, nullable = false, unique = true)
    private String name;

    @Column(name = "district", length = 80, nullable = false)
    private String district;

    @Column(name = "location", columnDefinition = "geography(Point,4326)", nullable = false)
    private Point location;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected TownEntity() {
    }

    public String getCode() {
        return code;
    }

    public String getName() {
        return name;
    }

    public String getDistrict() {
        return district;
    }

    public Point getLocation() {
        return location;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
