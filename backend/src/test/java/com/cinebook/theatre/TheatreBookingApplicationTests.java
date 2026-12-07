package com.cinebook.theatre;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Basic context-load smoke test. Run with `mvn test` once MySQL is configured
 * (or point spring.datasource.url at a test schema / H2 for a faster check).
 */
@SpringBootTest
class TheatreBookingApplicationTests {

    @Test
    void contextLoads() {
        // If the Spring context starts without exceptions, this test passes.
    }
}
