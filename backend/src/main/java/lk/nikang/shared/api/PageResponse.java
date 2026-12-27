package lk.nikang.shared.api;

import java.util.List;
import org.springframework.data.domain.Page;

/**
 * Stable pagination envelope for all REST collection endpoints.
 */
public record PageResponse<T>(
    List<T> items,
    int page,
    int size,
    long totalItems,
    int totalPages,
    boolean hasNext
) {
    public static <T> PageResponse<T> from(Page<T> springPage) {
        return new PageResponse<>(
            springPage.getContent(),
            springPage.getNumber(),
            springPage.getSize(),
            springPage.getTotalElements(),
            springPage.getTotalPages(),
            springPage.hasNext()
        );
    }
}
