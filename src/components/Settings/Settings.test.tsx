import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SettingsProvider } from '../../context/SettingsContext';
import { Header } from '../Header/Header';

function renderHeaderWithSettings() {
  return render(
    <SettingsProvider>
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    </SettingsProvider>
  );
}

describe('Settings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('opens settings modal, toggles preferences, and persists them to localStorage', async () => {
    const user = userEvent.setup();
    renderHeaderWithSettings();

    expect(screen.queryByRole('dialog', { name: 'Settings' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();

    const newTabCheckbox = screen.getByRole('checkbox', { name: /Open links in a new tab/i });
    expect(newTabCheckbox).not.toBeChecked();
    await user.click(newTabCheckbox);
    expect(newTabCheckbox).toBeChecked();
    expect(localStorage.getItem('openLinkInNewTab')).toBe('true');

    const nightRadio = screen.getByRole('radio', { name: /Night/i });
    await user.click(nightRadio);
    expect(nightRadio).toBeChecked();
    expect(localStorage.getItem('theme')).toBe('night');

    const fontInput = screen.getByLabelText(/Font size:/i);
    await user.clear(fontInput);
    await user.type(fontInput, '20');
    expect(localStorage.getItem('titleFontSize')).toBe('20');

    await user.click(screen.getByRole('button', { name: 'Close settings' }));
    expect(screen.queryByRole('dialog', { name: 'Settings' })).not.toBeInTheDocument();
  });
});
