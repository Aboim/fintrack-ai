import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DashboardCards } from '../components/DashboardCards';

const fmt = (v: number) => `${v}€`;

describe('DashboardCards', () => {
  it('renders balance, income and expense cards', () => {
    render(<DashboardCards balance={500} totalIncome={2000} totalExpenses={1500} formatCurrency={fmt} />);

    expect(screen.getByText('Saldo Atual')).toBeInTheDocument();
    expect(screen.getByText('Entradas')).toBeInTheDocument();
    expect(screen.getByText('Saídas')).toBeInTheDocument();
    expect(screen.getByText('500€')).toBeInTheDocument();
    expect(screen.getByText('2000€')).toBeInTheDocument();
    expect(screen.getByText('1500€')).toBeInTheDocument();
  });
});
