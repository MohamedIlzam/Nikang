package lk.nikang.listings;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import lk.nikang.locations.TownEntity;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class ListingSearchDao {

    record ListingRow(
        UUID id,
        UUID giverId,
        String title,
        String summary,
        String description,
        String categoryCode,
        ListingCondition condition,
        ListingStatus status,
        boolean isUrgent,
        Instant deadlineAt,
        String townCode,
        String handoverSpot,
        String pickupNotes,
        Instant createdAt,
        Instant updatedAt,
        Double distanceKm
    ) {
    }

    record SearchResultPage(List<ListingRow> rows, long totalElements) {
    }

    private final NamedParameterJdbcTemplate jdbc;

    ListingSearchDao(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    SearchResultPage search(ListingSearchQuery query, TownEntity refTown) {
        StringBuilder where = new StringBuilder(" WHERE l.status = :status ");
        MapSqlParameterSource params = new MapSqlParameterSource();

        ListingStatus effectiveStatus = query.status() != null ? query.status() : ListingStatus.AVAILABLE;
        if (effectiveStatus == ListingStatus.DRAFT || effectiveStatus == ListingStatus.REMOVED) {
            return new SearchResultPage(List.of(), 0L);
        }
        params.addValue("status", effectiveStatus.name());
        if (effectiveStatus == ListingStatus.AVAILABLE) {
            where.append(" AND (l.deadline_at IS NULL OR l.deadline_at > NOW()) ");
        }

        if (query.q() != null && !query.q().isBlank()) {
            String escaped = escapeLike(query.q().trim().toLowerCase(Locale.ROOT));
            params.addValue("pattern", "%" + escaped + "%");
            where.append(" AND (LOWER(l.title) LIKE :pattern ESCAPE '\\' OR LOWER(l.description) LIKE :pattern ESCAPE '\\') ");
        }

        if (query.category() != null && !query.category().isBlank() && !"all".equalsIgnoreCase(query.category().trim())) {
            params.addValue("category", query.category().trim().toLowerCase(Locale.ROOT));
            where.append(" AND l.category_code = :category ");
        }

        if (query.condition() != null) {
            params.addValue("condition", query.condition().name());
            where.append(" AND l.condition = :condition ");
        }

        if (query.urgentOnly()) {
            where.append(" AND l.is_urgent = TRUE ");
        }

        String distanceExpr = "NULL::double precision AS distance_km";
        if (refTown != null) {
            double refLon = refTown.getLocation().getX();
            double refLat = refTown.getLocation().getY();
            params.addValue("refLon", refLon);
            params.addValue("refLat", refLat);
            distanceExpr = "ROUND((ST_Distance(l.public_point, ST_SetSRID(ST_MakePoint(:refLon, :refLat), 4326)::geography) / 1000.0)::numeric, 1)::double precision AS distance_km";

            if (query.radiusKm() != null && query.radiusKm() > 0) {
                params.addValue("radiusMeters", query.radiusKm() * 1000.0);
                where.append(" AND ST_DWithin(l.public_point, ST_SetSRID(ST_MakePoint(:refLon, :refLat), 4326)::geography, :radiusMeters) ");
            } else {
                params.addValue("refTownCode", refTown.getCode());
                where.append(" AND l.town_code = :refTownCode ");
            }
        }

        String countSql = "SELECT COUNT(*) FROM listings l " + where;
        Long total = jdbc.queryForObject(countSql, params, Long.class);
        long totalElements = total != null ? total : 0L;
        if (totalElements == 0L) {
            return new SearchResultPage(List.of(), 0L);
        }

        String orderBy = resolveOrderBy(query.sort(), refTown != null);
        int size = Math.clamp(query.size(), 1, 50);
        int page = Math.max(query.page(), 0);
        params.addValue("limit", size);
        params.addValue("offset", (long) page * size);

        String selectSql = """
            SELECT l.id, l.giver_id, l.title, l.summary, l.description,
                   l.category_code, l.condition, l.status, l.is_urgent, l.deadline_at,
                   l.town_code, l.handover_spot, l.pickup_notes,
                   l.created_at, l.updated_at, %s
            FROM listings l
            %s
            %s
            LIMIT :limit OFFSET :offset
            """.formatted(distanceExpr, where, orderBy);

        List<ListingRow> rows = jdbc.query(selectSql, params, this::mapRow);
        return new SearchResultPage(rows, totalElements);
    }

    Map<UUID, List<ListingImageDto>> loadImagesByListingIds(List<UUID> listingIds) {
        if (listingIds == null || listingIds.isEmpty()) {
            return Map.of();
        }
        String sql = """
            SELECT id, listing_id, public_url, alt_text, sort_order
            FROM listing_images
            WHERE listing_id IN (:ids)
            ORDER BY listing_id, sort_order ASC
            """;
        MapSqlParameterSource params = new MapSqlParameterSource("ids", listingIds);
        Map<UUID, List<ListingImageDto>> grouped = new HashMap<>();
        jdbc.query(sql, params, rs -> {
            UUID listingId = rs.getObject("listing_id", UUID.class);
            ListingImageDto dto = new ListingImageDto(
                rs.getObject("id", UUID.class),
                rs.getString("public_url"),
                rs.getString("alt_text"),
                rs.getInt("sort_order")
            );
            grouped.computeIfAbsent(listingId, ignored -> new ArrayList<>()).add(dto);
        });
        return grouped;
    }

    private ListingRow mapRow(ResultSet rs, int rowNum) throws SQLException {
        double distance = rs.getDouble("distance_km");
        Double distanceKm = rs.wasNull() ? null : distance;
        return new ListingRow(
            rs.getObject("id", UUID.class),
            rs.getObject("giver_id", UUID.class),
            rs.getString("title"),
            rs.getString("summary"),
            rs.getString("description"),
            rs.getString("category_code"),
            ListingCondition.valueOf(rs.getString("condition")),
            ListingStatus.valueOf(rs.getString("status")),
            rs.getBoolean("is_urgent"),
            toInstant(rs.getTimestamp("deadline_at")),
            rs.getString("town_code"),
            rs.getString("handover_spot"),
            rs.getString("pickup_notes"),
            toInstant(rs.getTimestamp("created_at")),
            toInstant(rs.getTimestamp("updated_at")),
            distanceKm
        );
    }

    private String resolveOrderBy(String sort, boolean hasReferenceTown) {
        if (sort == null) {
            return " ORDER BY l.created_at DESC ";
        }
        return switch (sort.trim().toLowerCase(Locale.ROOT)) {
            case "nearest" -> hasReferenceTown
                ? " ORDER BY distance_km ASC NULLS LAST, l.created_at DESC "
                : " ORDER BY l.created_at DESC ";
            case "urgent" -> " ORDER BY l.is_urgent DESC, l.deadline_at ASC NULLS LAST, l.created_at DESC ";
            default -> " ORDER BY l.created_at DESC ";
        };
    }

    private String escapeLike(String raw) {
        return raw.replace("\\", "\\\\")
            .replace("%", "\\%")
            .replace("_", "\\_");
    }

    private Instant toInstant(Timestamp timestamp) {
        return timestamp == null ? null : timestamp.toInstant();
    }
}
