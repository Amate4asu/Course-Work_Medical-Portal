import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthProvider } from './auth/AuthContext';

describe('Sanity check', () => {
  it('должен складывать числа', () => {
    expect(1 + 1).toBe(2);
  });
});