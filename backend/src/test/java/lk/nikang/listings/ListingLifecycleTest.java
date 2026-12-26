package lk.nikang.listings;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import lk.nikang.shared.exception.ConflictException;
import org.junit.jupiter.api.Test;

class ListingLifecycleTest {

    @Test
    void allowsExpectedTransitions() {
        assertThat(ListingLifecycle.canTransition(ListingStatus.DRAFT, ListingStatus.AVAILABLE)).isTrue();
        assertThat(ListingLifecycle.canTransition(ListingStatus.AVAILABLE, ListingStatus.RESERVED)).isTrue();
        assertThat(ListingLifecycle.canTransition(ListingStatus.RESERVED, ListingStatus.AVAILABLE)).isTrue();
        assertThat(ListingLifecycle.canTransition(ListingStatus.RESERVED, ListingStatus.COLLECTED)).isTrue();
        assertThat(ListingLifecycle.canTransition(ListingStatus.AVAILABLE, ListingStatus.REMOVED)).isTrue();
        assertThat(ListingLifecycle.canTransition(ListingStatus.EXPIRED, ListingStatus.AVAILABLE)).isTrue();
    }

    @Test
    void rejectsTerminalAndInvalidTransitions() {
        assertThatThrownBy(() -> ListingLifecycle.assertTransition(ListingStatus.COLLECTED, ListingStatus.AVAILABLE))
            .isInstanceOf(ConflictException.class);
        assertThatThrownBy(() -> ListingLifecycle.assertTransition(ListingStatus.REMOVED, ListingStatus.AVAILABLE))
            .isInstanceOf(ConflictException.class);
        assertThatThrownBy(() -> ListingLifecycle.assertTransition(ListingStatus.DRAFT, ListingStatus.RESERVED))
            .isInstanceOf(ConflictException.class);
        assertThatThrownBy(() -> ListingLifecycle.assertTransition(ListingStatus.AVAILABLE, ListingStatus.COLLECTED))
            .isInstanceOf(ConflictException.class);
    }
}
