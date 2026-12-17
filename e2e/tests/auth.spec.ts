import { test, expect, type Page } from '@playwright/test';

const ADMIN = { email: 'admin@medportal.local', password: 'admin12345' };
const DOCTOR = { email: 'doctor@medportal.local', password: 'doctor12345' };

async function loginAs(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Пароль').fill(password);
  await page.getByRole('button', { name: 'Войти' }).click();
  await page.waitForURL('**/');
}

test.describe('Auth', () => {
  test('админ входит и видит админ-панель', async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.password);

    const user = JSON.parse((await page.evaluate(() => localStorage.getItem('user')))!);
    expect(user.role).toBe('ADMIN');

    await page.getByRole('link', { name: 'Админ-панель' }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { name: 'Админ-панель' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Создать врача' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Создать администратора' })).toBeVisible();
  });

  test('врач входит, но не видит ссылку админки и не может открыть /admin', async ({ page }) => {
    await loginAs(page, DOCTOR.email, DOCTOR.password);

    const user = JSON.parse((await page.evaluate(() => localStorage.getItem('user')))!);
    expect(user.role).toBe('DOCTOR');
    await expect(page.getByRole('link', { name: 'Админ-панель' })).toHaveCount(0);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/$/);
  });

  test('неверный пароль показывает ошибку', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Email').fill(ADMIN.email);
    await page.getByPlaceholder('Пароль').fill('wrong-password');
    await page.getByRole('button', { name: 'Войти' }).click();

    await expect(page.locator('.error')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('регистрация нового пациента и вход в личный кабинет', async ({ page }) => {
    const unique = Date.now();
    const email = `patient+${unique}@test.local`;

    await page.goto('/register');
    await page.getByPlaceholder('Фамилия').fill('Тестов');
    await page.getByPlaceholder('Имя').fill('Пациент');
    await page.getByPlaceholder('Отчество (необязательно)').fill('Тестович');
    await page.getByPlaceholder('Email').fill(email);
    await page.getByPlaceholder('Телефон').fill('+7-900-000-00-99');
    await page.getByPlaceholder('Пароль').fill('patient12345');
    await page.getByRole('button', { name: 'Зарегистрироваться' }).click();

    await page.waitForURL('**/');
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeTruthy();

    const user = JSON.parse((await page.evaluate(() => localStorage.getItem('user')))!);
    expect(user.role).toBe('PATIENT');
    expect(user.email).toBe(email);

    await page.getByRole('link', { name: 'Личный кабинет' }).click();
    await expect(page).toHaveURL(/\/account$/);
  });

  test('логаут чистит localStorage', async ({ page }) => {
    await loginAs(page, ADMIN.email, ADMIN.password);
    await page.getByRole('button', { name: 'Выйти' }).click();
    await expect(page).toHaveURL(/\/$/);
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeNull();
  });
});