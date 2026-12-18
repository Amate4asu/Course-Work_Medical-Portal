package com.task.med.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.task.med.dto.AdminAppointmentDto;
import com.task.med.dto.AdminStatsDto;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class ReportPdfService {

    private static final DateTimeFormatter DT_FMT =
            DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm");

    public byte[] buildReport(AdminStatsDto stats, List<AdminAppointmentDto> appointments) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Font h2Font = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13);
            Font normal = FontFactory.getFont(FontFactory.HELVETICA, 10);

            Paragraph title = new Paragraph("Отчёт по порталу медицинского учреждения", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            doc.add(title);

            Paragraph generated = new Paragraph(
                    "Сформирован: " + LocalDateTime.now().format(DT_FMT), normal);
            generated.setAlignment(Element.ALIGN_CENTER);
            doc.add(generated);
            doc.add(new Paragraph(" "));

            doc.add(new Paragraph("Сводная статистика", h2Font));
            doc.add(new Paragraph(" "));

            PdfPTable statsTable = new PdfPTable(2);
            statsTable.setWidthPercentage(100);
            addStatRow(statsTable, "Всего пользователей", String.valueOf(stats.totalUsers()), normal);
            addStatRow(statsTable, "Врачей", String.valueOf(stats.totalDoctors()), normal);
            addStatRow(statsTable, "Пациентов", String.valueOf(stats.totalPatients()), normal);
            addStatRow(statsTable, "Всего записей", String.valueOf(stats.totalAppointments()), normal);
            addStatRow(statsTable, "Записей сегодня", String.valueOf(stats.appointmentsToday()), normal);
            addStatRow(statsTable, "Ожидают подтверждения", String.valueOf(stats.appointmentsPending()), normal);
            addStatRow(statsTable, "Завершено", String.valueOf(stats.appointmentsCompleted()), normal);
            addStatRow(statsTable, "Отменено", String.valueOf(stats.appointmentsCancelled()), normal);
            addStatRow(statsTable, "Отзывов", String.valueOf(stats.totalReviews()), normal);
            addStatRow(statsTable, "Средний рейтинг",
                    String.format("%.2f", stats.averageRating()), normal);
            doc.add(statsTable);

            if (stats.topDoctors() != null && !stats.topDoctors().isEmpty()) {
                doc.add(new Paragraph(" "));
                doc.add(new Paragraph("Топ врачей по рейтингу", h2Font));
                doc.add(new Paragraph(" "));

                PdfPTable topTable = new PdfPTable(3);
                topTable.setWidthPercentage(100);
                addHeader(topTable, "Врач", normal);
                addHeader(topTable, "Средний рейтинг", normal);
                addHeader(topTable, "Отзывов", normal);
                for (AdminStatsDto.TopDoctorDto d : stats.topDoctors()) {
                    topTable.addCell(cell(d.doctorName(), normal));
                    topTable.addCell(cell(String.format("%.2f", d.averageRating()), normal));
                    topTable.addCell(cell(String.valueOf(d.reviewsCount()), normal));
                }
                doc.add(topTable);
            }

            doc.add(new Paragraph(" "));
            doc.add(new Paragraph("Последние записи", h2Font));
            doc.add(new Paragraph(" "));

            PdfPTable apptTable = new PdfPTable(4);
            apptTable.setWidthPercentage(100);
            addHeader(apptTable, "Дата/время", normal);
            addHeader(apptTable, "Пациент", normal);
            addHeader(apptTable, "Врач", normal);
            addHeader(apptTable, "Статус", normal);

            int limit = Math.min(appointments.size(), 50);
            for (int i = 0; i < limit; i++) {
                AdminAppointmentDto a = appointments.get(i);
                apptTable.addCell(cell(
                        a.dateTime().format(DT_FMT), normal));
                apptTable.addCell(cell(a.patientName(), normal));
                apptTable.addCell(cell(a.doctorName(), normal));
                apptTable.addCell(cell(a.status(), normal));
            }
            doc.add(apptTable);

            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Ошибка формирования PDF-отчёта", e);
        }
    }

    private void addStatRow(PdfPTable table, String label, String value, Font font) {
        table.addCell(cell(label, font));
        table.addCell(cell(value, font));
    }

    private void addHeader(PdfPTable table, String text, Font font) {
        PdfPCell c = cell(text, font);
        c.setGrayFill(0.9f);
        table.addCell(c);
    }

    private PdfPCell cell(String text, Font font) {
        PdfPCell c = new PdfPCell(new Phrase(text == null ? "" : text, font));
        c.setPadding(6);
        return c;
    }
}