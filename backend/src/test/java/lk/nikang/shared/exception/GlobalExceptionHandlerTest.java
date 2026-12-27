package lk.nikang.shared.exception;

import static org.assertj.core.api.Assertions.assertThat;

import lk.nikang.shared.api.ApiErrorResponse;
import lk.nikang.shared.config.RequestIdFilter;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @AfterEach
    void clearMdc() {
        MDC.clear();
    }

    @Test
    void formatsDomainExceptionsWithRequestId() {
        MDC.put(RequestIdFilter.MDC_KEY, "req-test-123");
        ResponseEntity<ApiErrorResponse> response = handler.handleDomain(
            new ConflictException("LISTING_UNAVAILABLE", "This listing is no longer available.")
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().code()).isEqualTo("LISTING_UNAVAILABLE");
        assertThat(response.getBody().requestId()).isEqualTo("req-test-123");
        assertThat(response.getBody().message()).contains("no longer available");
    }

    @Test
    void mapsNotFoundExceptionTo404() {
        ResponseEntity<ApiErrorResponse> response = handler.handleDomain(
            new ResourceNotFoundException("LISTING_NOT_FOUND", "Listing not found.")
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().code()).isEqualTo("LISTING_NOT_FOUND");
    }
}
