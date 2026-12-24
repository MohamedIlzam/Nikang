package lk.nikang.users;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import lk.nikang.locations.LocationService;
import lk.nikang.locations.TownEntity;
import lk.nikang.shared.exception.ForbiddenOperationException;
import lk.nikang.shared.exception.ResourceNotFoundException;
import lk.nikang.shared.exception.UnauthorizedException;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.shared.security.CurrentUserResolver;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService implements CurrentUserResolver {

    private static final String DEFAULT_ROLE_LABEL = "Community member";
    private static final String FALLBACK_DISPLAY_NAME = "Nikang Member";
    private static final String STATUS_ACTIVE = "ACTIVE";

    private final UserRepository userRepository;
    private final LocationService locationService;

    public UserService(UserRepository userRepository, LocationService locationService) {
        this.userRepository = userRepository;
        this.locationService = locationService;
    }

    @Override
    public Optional<AuthenticatedUser> resolveOptional(Authentication authentication) {
        if (authentication == null
            || !authentication.isAuthenticated()
            || authentication instanceof AnonymousAuthenticationToken) {
            return Optional.empty();
        }
        String subject = extractSubject(authentication);
        if (subject == null || subject.isBlank()) {
            return Optional.empty();
        }
        UserEntity entity = userRepository.findByOidcSubject(subject)
            .orElseGet(() -> provisionUserSafely(subject, extractDisplayName(authentication)));
        ensureActive(entity);
        return Optional.of(toAuthenticatedUser(entity));
    }

    @Override
    public AuthenticatedUser requireCurrentUser(Authentication authentication) {
        return resolveOptional(authentication)
            .orElseThrow(() -> new UnauthorizedException("UNAUTHORIZED", "Authentication is required."));
    }

    @Transactional(readOnly = true)
    public UserProfileDto getProfile(AuthenticatedUser currentUser) {
        UserEntity entity = userRepository.findById(currentUser.id())
            .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "User profile not found."));
        return toProfileDto(entity);
    }

    @Transactional
    public UserProfileDto updateProfile(AuthenticatedUser currentUser, UpdateProfileRequest request) {
        UserEntity entity = userRepository.findById(currentUser.id())
            .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "User profile not found."));
        ensureActive(entity);

        if (request.name() != null) {
            entity.setDisplayName(request.name().trim());
        }
        if (request.town() != null) {
            if (request.town().isBlank()) {
                entity.setHomeTownCode(null);
            } else {
                TownEntity town = locationService.requireTown(request.town());
                entity.setHomeTownCode(town.getCode());
            }
        }
        if (request.role() != null) {
            String trimmedRole = request.role().trim();
            entity.setRoleLabel(trimmedRole.isEmpty() ? DEFAULT_ROLE_LABEL : trimmedRole);
        }

        UserEntity saved = userRepository.save(entity);
        return toProfileDto(saved);
    }

    @Transactional(readOnly = true)
    public Map<UUID, PublicUserSummary> findSummariesByIds(Collection<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return Map.of();
        }
        return userRepository.findAllById(ids).stream()
            .collect(Collectors.toMap(UserEntity::getId, this::toPublicSummary));
    }

    @Transactional(readOnly = true)
    public PublicUserSummary requireSummary(UUID userId) {
        UserEntity entity = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "User not found."));
        return toPublicSummary(entity);
    }

    private UserEntity provisionUserSafely(String subject, String displayName) {
        UserEntity candidate = new UserEntity(subject, displayName, null, DEFAULT_ROLE_LABEL);
        try {
            return userRepository.saveAndFlush(candidate);
        } catch (DataIntegrityViolationException ex) {
            return userRepository.findByOidcSubject(subject).orElseThrow(() -> ex);
        }
    }

    private void ensureActive(UserEntity entity) {
        if (!STATUS_ACTIVE.equals(entity.getAccountStatus())) {
            throw new ForbiddenOperationException(
                "ACCOUNT_INACTIVE",
                "This account is not active."
            );
        }
    }

    private String extractSubject(Authentication authentication) {
        Object principal = authentication.getPrincipal();
        if (principal instanceof OidcUser oidcUser && oidcUser.getSubject() != null) {
            return oidcUser.getSubject();
        }
        if (principal instanceof OAuth2User oauth2User) {
            Object sub = oauth2User.getAttribute("sub");
            if (sub != null) {
                return sub.toString();
            }
        }
        return authentication.getName();
    }

    private String extractDisplayName(Authentication authentication) {
        Object principal = authentication.getPrincipal();
        String raw = null;
        if (principal instanceof OidcUser oidcUser) {
            raw = firstNonBlank(oidcUser.getFullName(), oidcUser.getGivenName(), oidcUser.getPreferredUsername());
        } else if (principal instanceof OAuth2User oauth2User) {
            raw = firstNonBlank(
                asString(oauth2User.getAttribute("name")),
                asString(oauth2User.getAttribute("given_name")),
                asString(oauth2User.getAttribute("preferred_username"))
            );
        }
        if (raw == null) {
            raw = authentication.getName();
        }
        if (raw == null) {
            return FALLBACK_DISPLAY_NAME;
        }
        String trimmed = raw.trim();
        if (trimmed.length() < 2) {
            return FALLBACK_DISPLAY_NAME;
        }
        return trimmed.length() > 60 ? trimmed.substring(0, 60).trim() : trimmed;
    }

    private String firstNonBlank(String... candidates) {
        for (String candidate : candidates) {
            if (candidate != null && !candidate.isBlank()) {
                return candidate;
            }
        }
        return null;
    }

    private String asString(Object value) {
        return value == null ? null : value.toString();
    }

    private AuthenticatedUser toAuthenticatedUser(UserEntity entity) {
        return new AuthenticatedUser(
            entity.getId(),
            entity.getOidcSubject(),
            entity.getDisplayName(),
            entity.getHomeTownCode(),
            entity.getRoleLabel(),
            entity.isVerified()
        );
    }

    private PublicUserSummary toPublicSummary(UserEntity entity) {
        return new PublicUserSummary(
            entity.getId(),
            entity.getDisplayName(),
            entity.getRoleLabel(),
            entity.isVerified()
        );
    }

    private UserProfileDto toProfileDto(UserEntity entity) {
        String townName = null;
        if (entity.getHomeTownCode() != null) {
            townName = locationService.findTown(entity.getHomeTownCode())
                .map(TownEntity::getName)
                .orElse(entity.getHomeTownCode());
        }
        return new UserProfileDto(
            entity.getId(),
            entity.getDisplayName(),
            townName,
            entity.getHomeTownCode(),
            entity.getRoleLabel(),
            entity.isVerified(),
            false
        );
    }
}
