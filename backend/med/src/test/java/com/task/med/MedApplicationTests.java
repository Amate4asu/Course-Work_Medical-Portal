package com.task.med;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
class MedApplicationTests {

	@Test
    void simpleSanityTest() {
        assertEquals(2, 1 + 1, "Математика должна работать");
    }

}
