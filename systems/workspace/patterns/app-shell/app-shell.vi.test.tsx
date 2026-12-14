// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { LayoutGrid } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { AppShell } from './app-shell';

describe('AppShell (locale vi, bản repo)', () => {
  it('nút "Thu gọn thanh bên"', () => {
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
    expect(screen.getByRole('button', { name: 'Thu gọn thanh bên' })).toBeInTheDocument();
  });
});
