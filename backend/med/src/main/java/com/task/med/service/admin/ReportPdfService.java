package com.task.med.service.admin;

import com.lowagie.text.*;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.task.med.dto.appointment.AdminAppointmentDto;
import com.task.med.dto.admin.AdminStatsDto;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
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

            BaseFont baseFont = loadUnicodeFont();
            Font titleFont = new Font(baseFont, 18, Font.BOLD);
            Font h2Font = new Font(baseFont, 13, Font.BOLD);
            Font normal = new Font(baseFont, 10, Font.NORMAL);

            addTitleSection(doc, titleFont, normal);
            addStatisticsSection(doc, stats, h2Font, normal);
            addTopDoctorsSection(doc, stats, h2Font, normal);
            addAppointmentsSection(doc, appointments, h2Font, normal);
            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Ошибка формирования PDF-отчёта", e);
        }
    }

    private BaseFont loadUnicodeFont() throws IOException, DocumentException {
        try (InputStream font = getClass().getResourceAsStream("/fonts/NotoSans-Regular.ttf")) {
            if (font == null) {
                throw new IOException("Не найден шрифт /fonts/NotoSans-Regular.ttf");
            }
            return BaseFont.createFont(
                    "NotoSans-Regular.ttf",
                    BaseFont.IDENTITY_H,
                    BaseFont.EMBEDDED,
                    false,
                    font.readAllBytes(),
                    null
            );
        }
    }

    private void addTitleSection(Document doc, Font titleFont, Font normal) throws DocumentException {
        Paragraph title = new Paragraph("Отчёт по порталу медицинского учреждения", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        doc.add(title);

        Paragraph generated = new Paragraph(
                "Сформирован: " + LocalDateTime.now().format(DT_FMT), normal);
        generated.setAlignment(Element.ALIGN_CENTER);
        doc.add(generated);
        doc.add(new Paragraph(" "));
    }

    private void addStatisticsSection(
            Document doc, AdminStatsDto stats, Font heading, Font normal) throws DocumentException {
        doc.add(new Paragraph("Сводная статистика", heading));
        doc.add(new Paragraph(" "));

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);
        addStatRow(table, "Всего пользователей", String.valueOf(stats.totalUsers()), normal);
        addStatRow(table, "Врачей", String.valueOf(stats.totalDoctors()), normal);
        addStatRow(table, "Пациентов", String.valueOf(stats.totalPatients()), normal);
        addStatRow(table, "Всего записей", String.valueOf(stats.totalAppointments()), normal);
        addStatRow(table, "Записей сегодня", String.valueOf(stats.appointmentsToday()), normal);
        addStatRow(table, "Ожидают подтверждения", String.valueOf(stats.appointmentsPending()), normal);
        addStatRow(table, "Завершено", String.valueOf(stats.appointmentsCompleted()), normal);
        addStatRow(table, "Отменено", String.valueOf(stats.appointmentsCancelled()), normal);
        addStatRow(table, "Отзывов", String.valueOf(stats.totalReviews()), normal);
        addStatRow(table, "Средний рейтинг", String.format("%.2f", stats.averageRating()), normal);
        doc.add(table);
    }

    private void addTopDoctorsSection(
            Document doc, AdminStatsDto stats, Font heading, Font normal) throws DocumentException {
        if (stats.topDoctors() == null || stats.topDoctors().isEmpty()) return;

        doc.add(new Paragraph(" "));
        doc.add(new Paragraph("Топ врачей по рейтингу", heading));
        doc.add(new Paragraph(" "));

        PdfPTable table = new PdfPTable(3);
        table.setWidthPercentage(100);
        addHeader(table, "Врач", normal);
        addHeader(table, "Средний рейтинг", normal);
        addHeader(table, "Отзывов", normal);
        for (AdminStatsDto.TopDoctorDto doctor : stats.topDoctors()) {
            table.addCell(cell(doctor.doctorName(), normal));
            table.addCell(cell(String.format("%.2f", doctor.averageRating()), normal));
            table.addCell(cell(String.valueOf(doctor.reviewsCount()), normal));
        }
        doc.add(table);
    }

    private void addAppointmentsSection(
            Document doc, List<AdminAppointmentDto> appointments, Font heading, Font normal)
            throws DocumentException {
        doc.add(new Paragraph(" "));
        doc.add(new Paragraph("Последние записи", heading));
        doc.add(new Paragraph(" "));

        PdfPTable table = new PdfPTable(4);
        table.setWidthPercentage(100);
        addHeader(table, "Дата/время", normal);
        addHeader(table, "Пациент", normal);
        addHeader(table, "Врач", normal);
        addHeader(table, "Статус", normal);

        int limit = Math.min(appointments.size(), 50);
        for (int i = 0; i < limit; i++) {
            AdminAppointmentDto appointment = appointments.get(i);
            table.addCell(cell(appointment.dateTime().format(DT_FMT), normal));
            table.addCell(cell(appointment.patientName(), normal));
            table.addCell(cell(appointment.doctorName(), normal));
            table.addCell(cell(appointment.status(), normal));
        }
        doc.add(table);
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