package lk.nikang.users;

import java.util.UUID;

public record UserProfileDto(
    UUID id,
    String name,
    String town,
    String townCode,
    String role,
    boolean isVerified,
    boolean isDemo
) {
}
