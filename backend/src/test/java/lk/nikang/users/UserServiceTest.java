package lk.nikang.users;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import lk.nikang.locations.LocationService;
import lk.nikang.locations.TownEntity;
import lk.nikang.shared.exception.UnauthorizedException;
import lk.nikang.shared.security.AuthenticatedUser;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.test.util.ReflectionTestUtils;

class UserServiceTest {

    @Test
    void requireCurrentUserRejectsNullAndAnonymous() {
        UserService service = new UserService(mock(UserRepository.class), mock(LocationService.class));

        assertThatThrownBy(() -> service.requireCurrentUser(null))
            .isInstanceOf(UnauthorizedException.class);

        AnonymousAuthenticationToken anonymous = new AnonymousAuthenticationToken(
            "key", "anonymousUser", AuthorityUtils.createAuthorityList("ROLE_ANONYMOUS")
        );
        assertThatThrownBy(() -> service.requireCurrentUser(anonymous))
            .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void provisionsNewOidcUserOnFirstLoginAndRecoversFromConcurrentInsert() {
        UserRepository userRepository = mock(UserRepository.class);
        LocationService locationService = mock(LocationService.class);
        UserService service = new UserService(userRepository, locationService);

        OidcIdToken idToken = new OidcIdToken(
            "token",
            Instant.now(),
            Instant.now().plusSeconds(300),
            Map.of("sub", "wso2-sub-123", "name", "Nimal Perera")
        );
        DefaultOidcUser oidcUser = new DefaultOidcUser(
            AuthorityUtils.createAuthorityList("ROLE_USER"), idToken
        );
        OAuth2AuthenticationToken auth = new OAuth2AuthenticationToken(
            oidcUser, oidcUser.getAuthorities(), "wso2is"
        );

        UserEntity existingAfterRace = new UserEntity("wso2-sub-123", "Nimal Perera", null, "Community member");
        UUID assignedId = UUID.randomUUID();
        ReflectionTestUtils.setField(existingAfterRace, "id", assignedId);

        when(userRepository.findByOidcSubject("wso2-sub-123"))
            .thenReturn(Optional.empty())
            .thenReturn(Optional.of(existingAfterRace));
        when(userRepository.saveAndFlush(any(UserEntity.class)))
            .thenThrow(new DataIntegrityViolationException("duplicate oidc_subject"));

        AuthenticatedUser resolved = service.requireCurrentUser(auth);

        assertThat(resolved.id()).isEqualTo(assignedId);
        assertThat(resolved.oidcSubject()).isEqualTo("wso2-sub-123");
        assertThat(resolved.displayName()).isEqualTo("Nimal Perera");
        assertThat(resolved.isVerified()).isFalse();
        verify(userRepository).saveAndFlush(any(UserEntity.class));
    }

    @Test
    void updateProfileUpdatesAllowedFieldsAndResolvesTown() {
        UserRepository userRepository = mock(UserRepository.class);
        LocationService locationService = mock(LocationService.class);
        UserService service = new UserService(userRepository, locationService);

        UUID userId = UUID.randomUUID();
        UserEntity entity = new UserEntity("sub-1", "Old Name", null, "Community member");
        ReflectionTestUtils.setField(entity, "id", userId);

        TownEntity kandy = mock(TownEntity.class);
        when(kandy.getCode()).thenReturn("kandy");
        when(kandy.getName()).thenReturn("Kandy");

        when(userRepository.findById(userId)).thenReturn(Optional.of(entity));
        when(locationService.requireTown("Kandy")).thenReturn(kandy);
        when(locationService.findTown("kandy")).thenReturn(Optional.of(kandy));
        when(userRepository.save(entity)).thenReturn(entity);

        AuthenticatedUser current = new AuthenticatedUser(userId, "sub-1", "Old Name", null, "Community member", false);
        UserProfileDto updated = service.updateProfile(
            current,
            new UpdateProfileRequest("  Amaya Silva  ", "Kandy", "Peradeniya Student")
        );

        assertThat(updated.name()).isEqualTo("Amaya Silva");
        assertThat(updated.town()).isEqualTo("Kandy");
        assertThat(updated.townCode()).isEqualTo("kandy");
        assertThat(updated.role()).isEqualTo("Peradeniya Student");
        assertThat(updated.isVerified()).isFalse();
        assertThat(updated.isDemo()).isFalse();
    }
}
