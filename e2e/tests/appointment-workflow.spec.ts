import { test, expect, type Page } from '@playwright/test';

async function loginAs(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Пароль').fill(password);
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page).toHaveURL(/\/(admin|doctor|patient|change-password)$/);
}

async function logout(page: Page) {
  await page.getByRole('button', { name: 'Выйти' }).click();
  await expect(page).toHaveURL(/\/login$/);
}

test('patient books, doctor completes medical record, patient leaves a review', async ({ page }) => {
  const unique = Date.now();
  const doctorEmail = `workflow-doctor-${unique}@test.local`;
  const temporaryPassword = 'doctor12345';
  const permanentPassword = 'doctor-permanent-123';
  const doctorLastName = `Тестовый${unique}`;
  const patientEmail = `workflow-patient-${unique}@test.local`;
  const patientLastName = `Пациент${unique}`;

  await loginAs(page, 'admin@medportal.local', 'admin12345');
  await page.goto('/admin/doctors');
  await page.getByTitle('Добавить врача').click();
  const doctorForm = page.locator('.modal form');
  await doctorForm.getByPlaceholder('Email').fill(doctorEmail);
  await doctorForm.getByPlaceholder('Временный пароль').fill(temporaryPassword);
  await doctorForm.getByPlaceholder('Фамилия').fill(doctorLastName);
  await doctorForm.getByPlaceholder('Имя').fill('Тест');
  await doctorForm.getByPlaceholder('Отчество').fill('Врач');
  await doctorForm.getByPlaceholder('Телефон').fill('+7-900-100-10-10');
  await doctorForm.getByPlaceholder('Специальность').fill('Терапевт');
  await doctorForm.getByPlaceholder('Кабинет').fill('303');
  await doctorForm.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByRole('heading', { name: `${doctorLastName} Тест` })).toBeVisible();

  await logout(page);
  await loginAs(page, doctorEmail, temporaryPassword);
  await expect(page).toHaveURL(/\/change-password$/);
  await page.getByPlaceholder('Текущий (временный) пароль').fill(temporaryPassword);
  await page.getByPlaceholder('Новый пароль').fill(permanentPassword);
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page).toHaveURL(/\/doctor$/);

  const appointmentDate = await page.evaluate(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    const formatted = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
    const weekdays = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда',
      'Четверг', 'Пятница', 'Суббота'];
    return { formatted, weekday: weekdays[date.getDay()] };
  });
  const scheduleResponse = page.waitForResponse(response =>
    response.url().endsWith('/api/doctor/schedule') &&
    response.request().method() === 'GET'
  );
  await page.goto('/doctor/schedule');
  await scheduleResponse;
  const weekdayCard = page.locator('.form-card').filter({
    has: page.getByRole('heading', { name: appointmentDate.weekday, exact: true })
  });
  await expect(weekdayCard.getByText('Выходной')).toBeVisible();
  await weekdayCard.getByRole('button', { name: '+ интервал' }).click();
  await expect(weekdayCard.locator('input[type="time"]')).toHaveCount(2);
  await page.getByRole('button', { name: 'Сохранить расписание' }).click();
  await expect(page.getByText('Расписание сохранено')).toBeVisible();

  await logout(page);
  await page.goto('/register');
  await page.getByPlaceholder('Фамилия').fill(patientLastName);
  await page.getByPlaceholder('Имя').fill('Тест');
  await page.getByPlaceholder('Отчество (необязательно)').fill('Пациент');
  await page.getByPlaceholder('Email').fill(patientEmail);
  await page.getByPlaceholder('Телефон').fill('+7-900-100-10-11');
  await page.getByPlaceholder('Пароль').fill('patient12345');
  await page.getByRole('button', { name: 'Зарегистрироваться' }).click();
  await expect(page).toHaveURL(/\/patient$/);

  await page.goto('/booking');
  await page.getByRole('combobox').nth(1).selectOption({
    label: `${doctorLastName} Тест — Терапевт`
  });
  await page.locator('input[type="date"]').fill(appointmentDate.formatted);
  await page.getByRole('button', { name: '09:00' }).click();
  await page.getByRole('button', { name: 'Записаться' }).click();
  await expect(page.getByRole('heading', { name: 'Запись создана' })).toBeVisible();

  await logout(page);
  await loginAs(page, doctorEmail, permanentPassword);
  const appointmentCard = page.locator('.doctor-appointment-card')
    .filter({ hasText: patientLastName });
  await expect(appointmentCard).toBeVisible();
  await appointmentCard.getByRole('button', { name: 'Подтвердить' }).click();
  await appointmentCard.getByRole('link', { name: 'Заполнить ЭМК' }).click();
  await page.getByLabel('Диагноз').fill('Тестовый диагноз');
  await page.getByRole('button', { name: 'Сохранить и завершить приём' }).click();
  await expect(page.getByText('Медкарта сохранена, приём завершён')).toBeVisible();

  await logout(page);
  await loginAs(page, patientEmail, 'patient12345');
  const patientAppointment = page.locator('.doctor-card').filter({ hasText: doctorLastName });
  await expect(patientAppointment.getByText('Завершён')).toBeVisible();
  await patientAppointment.getByRole('button', { name: 'Оставить отзыв' }).click();
  await page.getByLabel('Текст отзыва').fill('Проверка сквозного сценария');
  await page.getByRole('button', { name: 'Отправить' }).click();
  await expect(page.getByText('Отзыв отправлен')).toBeVisible();
});
