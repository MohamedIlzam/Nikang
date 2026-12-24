package lk.nikang.users;

import java.util.UUID;

public record PublicUserSummary(
    UUID id,
    String displayName,
    String role,
    boolean isVerified
) {
}
