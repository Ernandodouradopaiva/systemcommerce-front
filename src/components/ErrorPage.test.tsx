import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ErrorPage } from '@/components/ErrorPage';
import { ThemeProvider } from '@mui/material';
import { appTheme } from '@/app/theme';

describe('ErrorPage', () => {
  it('renderiza código e título', () => {
    render(
      <ThemeProvider theme={appTheme}>
        <MemoryRouter>
          <ErrorPage code="404" title="Página não encontrada" description="Não existe" />
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('Página não encontrada')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toBeInTheDocument();
  });
});
