import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the public home page and navigation', () => {
    render(createElement(App));

    expect(screen.getByRole('heading', { name: 'Портал медицинского учреждения' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'МедПортал' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Регистрация' })).toBeTruthy();
  });
});