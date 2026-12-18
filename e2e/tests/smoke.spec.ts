import { test, expect } from '@playwright/test';

test.describe('Smoke', () => {
  test('главная открывается, есть навигация', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'МедПортал' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Врачи' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Услуги' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Регистрация' })).toBeVisible();
  });

  test('страница логина содержит форму', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByPlaceholder('Email')).toBeVisible();
    await expect(page.getByPlaceholder('Пароль')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Войти' })).toBeVisible();
  });

  test('страница регистрации содержит все поля', async ({ page }) => {
    await page.goto('/register');
    for (const ph of ['Фамилия', 'Имя', 'Отчество (необязательно)', 'Email', 'Телефон', 'Пароль']) {
      await expect(page.getByPlaceholder(ph)).toBeVisible();
    }
    await expect(page.getByRole('button', { name: 'Зарегистрироваться' })).toBeVisible();
  });

  test('каталог открывается без авторизации и показывает врача из сида', async ({ page }) => {
    await page.goto('/doctors');
    await expect(page.getByRole('heading', { name: 'Каталог врачей' })).toBeVisible();
    await expect(page.locator('.doctor-card').first()).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('heading', { name: 'Петров Иван Иванович' })).toBeVisible();
  });
});