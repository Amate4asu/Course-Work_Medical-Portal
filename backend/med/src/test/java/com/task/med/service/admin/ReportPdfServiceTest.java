package com.task.med.service.admin;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import com.task.med.dto.appointment.AdminAppointmentDto;
import com.task.med.dto.admin.AdminStatsDto;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;

class ReportPdfServiceTest {

    @Test
    void reportEmbedsCyrillicText() throws Exception {
        AdminStatsDto stats = new AdminStatsDto(
                10, 2, 8, 4, 1, 1, 2, 0, 3, 4.5,
                List.of(new AdminStatsDto.TopDoctorDto(1L, "Иванов Иван", 4.5, 3))
        );
        AdminAppointmentDto appointment = new AdminAppointmentDto(
                1L, "Петров Пётр", "patient@example.com", "Иванов Иван",
                LocalDateTime.of(2026, 12, 19, 9, 0), "Завершён",
                LocalDateTime.of(2026, 12, 18, 12, 0)
        );

        PdfReader reader = new PdfReader(new ReportPdfService().buildReport(stats, List.of(appointment)));
        try {
            String text = new PdfTextExtractor(reader).getTextFromPage(1);
            assertTrue(text.contains("Сводная статистика"));
            assertTrue(text.contains("Петров Пётр"));
            assertTrue(text.contains("Завершён"));
        } finally {
            reader.close();
        }
    }
}
