// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LayoutGrid } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { AppShell, type AppShellProps } from './app-shell';

vi.mock('@core/i18n/locale', async () => {
  const { enMessages } = await import('@core/i18n/en');
  return { messages: enMessages, locale: 'en', intlLocale: 'en-US' };
});

const renderShell = (props?: Partial<AppShellProps>) =>
  render(
    <AppShell
      brandName="Acme"
      navItems={[{ id: 'home', label: 'Home', href: '/', icon: <LayoutGrid /> }]}
      activeNavId="home"
      breadcrumbs={[{ label: 'Home' }]}
      commandGroups={[{ heading: 'Pages', items: [{ id: 'x', label: 'Go', onSelect: () => {} }] }]}
      user={{ name: 'Sam' }}
      title="Title"
      {...props}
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

  it('không có user thì không có nút tài khoản và Sign out', () => {
    renderShell({ user: undefined });
    expect(screen.queryByRole('button', { name: 'Account' })).toBeNull();
    expect(screen.queryByText('Sign out')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Search or run a command' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument();
  });

  it('có user thì có nút tài khoản và menu Profile, Sign out', async () => {
    renderShell();
    await userEvent.click(screen.getByRole('button', { name: 'Account' }));
    expect(await screen.findByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('Sign out')).toBeInTheDocument();
  });
});
