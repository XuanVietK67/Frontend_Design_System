'use client';

import { useState, type ReactNode } from 'react';
import { LayoutGrid } from 'lucide-react';
import { Pagination } from '../design-system/core/ui/pagination/pagination';
import { AppShell } from '../design-system/systems/workspace/patterns/app-shell/app-shell';

export function Shell({ children }: { children: ReactNode }) {
  const [page, setPage] = useState(1);
  return (
    <AppShell
      brandName="Fixture"
      navItems={[{ id: 'home', label: 'Home', href: '/', icon: <LayoutGrid className="size-4" /> }]}
      activeNavId="home"
      breadcrumbs={[{ label: 'Home' }]}
      commandGroups={[{ heading: 'Pages', items: [{ id: 'home', label: 'Home', onSelect: () => {} }] }]}
      user={{ name: 'Smoke' }}
      title="Fixture"
    >
      {children}
      <Pagination page={page} pageCount={3} onPageChange={setPage} />
    </AppShell>
  );
}
