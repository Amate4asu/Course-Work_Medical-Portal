package com.task.med;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:medtest;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password="
})
class MedApplicationTests {

	@Test
    void simpleSanityTest() {
        assertEquals(2, 1 + 1, "Математика должна работать");
    }

}
