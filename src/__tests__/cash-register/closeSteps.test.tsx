import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import { CountStep } from '@/features/cash-register/components/CloseRegisterWizard/CountStep';
import { ResultStep } from '@/features/cash-register/components/CloseRegisterWizard/ResultStep';

describe('cierre de caja: pasos', () => {
  it('conteo por billetes suma con + y muestra el total', () => {
    const onBillChange = vi.fn();
    render(
      <CountStep mode="bills" onModeChange={() => {}} total="" onTotalChange={() => {}}
        bills={{ '50000': 2 }} onBillChange={onBillChange} counted={100000} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Más 50000' }));
    expect(onBillChange).toHaveBeenCalledWith(50000, 3);
    expect(screen.getByText('Total contado').parentElement?.textContent).toMatch(/100\.000/);
  });

  it('faltante: lo dice y pide nota', () => {
    render(
      <ResultStep counted={95000} expected={100000} difference={-5000} status="short"
        showExpected note="" onNoteChange={() => {}} noteRequired />,
    );
    expect(screen.getByText(/Faltante de/)).toBeInTheDocument();
    expect(screen.getByText(/obligatoria/)).toBeInTheDocument();
  });

  it('cierre a ciegas: no muestra esperado ni diferencia', () => {
    render(
      <ResultStep counted={95000} expected={100000} difference={-5000} status="short"
        showExpected={false} note="" onNoteChange={() => {}} noteRequired={false} />,
    );
    expect(screen.queryByText(/Faltante/)).not.toBeInTheDocument();
    expect(screen.queryByText('Debería haber')).not.toBeInTheDocument();
  });
});
