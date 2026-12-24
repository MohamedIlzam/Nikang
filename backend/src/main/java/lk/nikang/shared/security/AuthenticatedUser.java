package lk.nikang.shared.security;

import java.util.UUID;

public record AuthenticatedUser(
    UUID id,
    String oidcSubject,
    String displayName,
    String homeTownCode,
    String roleLabel,
    boolean isVerified
) {
}
