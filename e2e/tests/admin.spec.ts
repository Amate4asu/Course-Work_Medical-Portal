import { test, expect } from '@playwright/test';

test.describe('Admin', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Email').fill('admin@medportal.local');
    await page.getByPlaceholder('Пароль').fill('admin12345');
    await page.getByRole('button', { name: 'Войти' }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/doctors');
  });

  test('админ создаёт врача через форму', async ({ page }) => {
    const unique = Date.now();
    const email = `doc+${unique}@test.local`;
    const lastName = `Тестов${unique}`;

    await page.getByTitle('Добавить врача').click();
    const form = page.locator('.modal form');
    await form.getByPlaceholder('Email').fill(email);
    await form.getByPlaceholder('Временный пароль').fill('doctor12345');
    await form.getByPlaceholder('Фамилия').fill(lastName);
    await form.getByPlaceholder('Имя').fill('Доктор');
    await form.getByPlaceholder('Отчество').fill('Тестович');
    await form.getByPlaceholder('Телефон').fill('+7-900-000-00-77');
    await form.getByPlaceholder('Специальность').fill('Хирург');
    await form.getByPlaceholder('Кабинет').fill('202');
    await form.getByRole('button', { name: 'Сохранить' }).click();

    await expect(page.getByRole('heading', { name: `${lastName} Доктор` })).toBeVisible();
  });
});