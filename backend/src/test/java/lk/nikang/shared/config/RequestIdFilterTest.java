package lk.nikang.shared.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class RequestIdFilterTest {

    private final RequestIdFilter filter = new RequestIdFilter();

    @Test
    void acceptsSafeRequestId() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader(RequestIdFilter.HEADER_NAME, "abc-123_XYZ.9");
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilter(req, res, new MockFilterChain());

        assertThat(res.getHeader(RequestIdFilter.HEADER_NAME)).isEqualTo("abc-123_XYZ.9");
    }

    @Test
    void replacesCrLfAndInvalidRequestIdsWithUuid() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader(RequestIdFilter.HEADER_NAME, "bad\r\nforged-log-line");
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilter(req, res, new MockFilterChain());

        String header = res.getHeader(RequestIdFilter.HEADER_NAME);
        assertThat(header).doesNotContain("\r", "\n", "forged");
        assertThat(UUID.fromString(header)).isNotNull();
    }
}
