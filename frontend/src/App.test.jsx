import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthProvider } from './auth/AuthContext';

describe('Sanity check', () => {
  it('должен складывать числа', () => {
    expect(1 + 1).toBe(2);
  });
});

describe('AuthProvider', () => {
  it('clears invalid saved auth data instead of crashing', () => {
    localStorage.setItem('user', 'Petr32');
    localStorage.setItem('token', 'stale-token');

    render(
      <AuthProvider>
        <p>Портал загружен</p>
      </AuthProvider>,
    );

    expect(screen.getByText('Портал загружен')).toBeInTheDocument();
    expect(localStorage.getItem('user')).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });
});