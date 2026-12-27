package lk.nikang.shared.security;

import java.util.Optional;
import org.springframework.security.core.Authentication;

public interface CurrentUserResolver {

    Optional<AuthenticatedUser> resolveOptional(Authentication authentication);

    AuthenticatedUser requireCurrentUser(Authentication authentication);
}
