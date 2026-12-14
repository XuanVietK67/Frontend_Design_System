// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { LayoutGrid } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { AppShell } from './app-shell';

vi.mock('@core/i18n/locale', async () => {
  const { enMessages } = await import('@core/i18n/en');
  return { messages: enMessages, locale: 'en', intlLocale: 'en-US' };
});

const renderShell = () =>
  render(
    <AppShell
      brandName="Acme"
      navItems={[{ id: 'home', label: 'Home', href: '/', icon: <LayoutGrid /> }]}
      activeNavId="home"
      breadcrumbs={[{ label: 'Home' }]}
      commandGroups={[{ heading: 'Pages', items: [{ id: 'x', label: 'Go', onSelect: () => {} }] }]}
      user={{ name: 'Sam' }}
      title="Title"
    >
      <p>content</p>
    </AppShell>,
  );

describe('AppShell (locale en)', () => {
  it('nhãn tiếng Anh', () => {
    renderShell();
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument();
    expect(screen.getAllByRole('navigation', { name: 'Main navigation' }).length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText('Search or run a command').length).toBeGreaterThan(0);
  });
});
