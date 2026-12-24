package lk.nikang.listings;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;
import lk.nikang.shared.exception.ConflictException;

public final class ListingLifecycle {

    private static final Map<ListingStatus, Set<ListingStatus>> ALLOWED_TRANSITIONS =
        new EnumMap<>(ListingStatus.class);

    static {
        ALLOWED_TRANSITIONS.put(ListingStatus.DRAFT, EnumSet.of(
            ListingStatus.AVAILABLE, ListingStatus.REMOVED
        ));
        ALLOWED_TRANSITIONS.put(ListingStatus.AVAILABLE, EnumSet.of(
            ListingStatus.RESERVED, ListingStatus.COLLECTED, ListingStatus.EXPIRED, ListingStatus.REMOVED
        ));
        ALLOWED_TRANSITIONS.put(ListingStatus.RESERVED, EnumSet.of(
            ListingStatus.AVAILABLE, ListingStatus.COLLECTED, ListingStatus.EXPIRED, ListingStatus.REMOVED
        ));
        ALLOWED_TRANSITIONS.put(ListingStatus.EXPIRED, EnumSet.of(
            ListingStatus.AVAILABLE, ListingStatus.REMOVED
        ));
        ALLOWED_TRANSITIONS.put(ListingStatus.COLLECTED, EnumSet.noneOf(ListingStatus.class));
        ALLOWED_TRANSITIONS.put(ListingStatus.REMOVED, EnumSet.noneOf(ListingStatus.class));
    }

    private ListingLifecycle() {
    }

    public static boolean canTransition(ListingStatus from, ListingStatus to) {
        if (from == null || to == null) {
            return false;
        }
        return ALLOWED_TRANSITIONS.getOrDefault(from, Set.of()).contains(to);
    }

    public static void assertTransition(ListingStatus from, ListingStatus to) {
        if (!canTransition(from, to)) {
            throw new ConflictException(
                "INVALID_STATUS_TRANSITION",
                "Cannot transition listing status from " + from + " to " + to + "."
            );
        }
    }
}
