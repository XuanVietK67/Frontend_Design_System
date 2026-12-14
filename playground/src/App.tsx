import { useState, type MouseEvent } from 'react';
import { TokensPage } from './pages/TokensPage';
import { SYSTEM_IDS, UI_PAGES, getPatternPages } from './registry';
import {
  applySystemAndTheme,
  buildUrl,
  readStateFromUrl,
  writeStateToUrl,
  type Density,
  type PlaygroundState,
  type Theme,
} from './state';

export function App() {
  const [state, setState] = useState<PlaygroundState>(() => readStateFromUrl());

  function updateState(patch: Partial<PlaygroundState>) {
    const next: PlaygroundState = { ...state, ...patch };
    setState(next);
    applySystemAndTheme(next.system, next.theme, next.density);
    writeStateToUrl(next);
  }

  function navigateToPage(event: MouseEvent<HTMLAnchorElement>, pageId: string) {
    if (
      pageId.startsWith('patterns/') ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    updateState({ page: pageId });
  }

  const patternPages = getPatternPages(state.system);
  const allDemoPages = [...UI_PAGES, ...patternPages];
  const activeDemo = allDemoPages.find((entry) => entry.id === state.page);

  if (state.page.startsWith('patterns/') && activeDemo) {
    return <activeDemo.Component />;
  }

  const pageHref = (pageId: string) => buildUrl({ ...state, page: pageId });

  return (
    <div className="min-h-screen bg-surface text-text">
      <header className="border-b border-border bg-surface-raised">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="text-base font-semibold text-text">Playground</span>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="ds-system-select" className="text-sm text-text-muted">
                Hệ thống
              </label>
              <select
                id="ds-system-select"
                value={state.system}
                onChange={(event) => updateState({ system: event.target.value })}
                className="h-control-sm rounded-md border border-border-strong bg-surface-raised px-2 text-sm text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {SYSTEM_IDS.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="ds-theme-select" className="text-sm text-text-muted">
                Chế độ
              </label>
              <select
                id="ds-theme-select"
                value={state.theme}
                onChange={(event) => updateState({ theme: event.target.value as Theme })}
                className="h-control-sm rounded-md border border-border-strong bg-surface-raised px-2 text-sm text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <option value="light">Sáng</option>
                <option value="dark">Tối</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="ds-density-select" className="text-sm text-text-muted">
                Mật độ
              </label>
              <select
                id="ds-density-select"
                value={state.density}
                onChange={(event) => updateState({ density: event.target.value as Density })}
                className="h-control-sm rounded-md border border-border-strong bg-surface-raised px-2 text-sm text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <option value="compact">Gọn</option>
                <option value="comfortable">Thoáng</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-content flex-col md:flex-row">
        <nav
          aria-label="Danh sách trang"
          className="border-b border-border bg-surface p-4 md:w-sidebar md:shrink-0 md:border-r md:border-b-0"
        >
          <ul className="space-y-1">
            <li>
              <a
                href={pageHref('tokens')}
                onClick={(event) => navigateToPage(event, 'tokens')}
                aria-current={state.page === 'tokens' ? 'page' : undefined}
                className={`flex min-h-control-sm items-center rounded-md px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                  state.page === 'tokens'
                    ? 'bg-surface-selected font-medium text-text'
                    : 'text-text hover:bg-surface-hover'
                }`}
              >
                Token
              </a>
            </li>
          </ul>

          <div className="mt-5 space-y-2">
            <p className="px-3 text-xs font-semibold uppercase tracking-wide text-text-muted">
              Component
            </p>
            {UI_PAGES.length > 0 ? (
              <ul className="space-y-1">
                {UI_PAGES.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={pageHref(entry.id)}
                      onClick={(event) => navigateToPage(event, entry.id)}
                      aria-current={state.page === entry.id ? 'page' : undefined}
                      className={`flex min-h-control-sm items-center rounded-md px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                        state.page === entry.id
                          ? 'bg-surface-selected font-medium text-text'
                          : 'text-text hover:bg-surface-hover'
                      }`}
                    >
                      {entry.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 text-xs text-text-muted">Chưa có component</p>
            )}
          </div>

          <div className="mt-5 space-y-2">
            <p className="px-3 text-xs font-semibold uppercase tracking-wide text-text-muted">
              Pattern
            </p>
            {patternPages.length > 0 ? (
              <ul className="space-y-1">
                {patternPages.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={pageHref(entry.id)}
                      onClick={(event) => navigateToPage(event, entry.id)}
                      aria-current={state.page === entry.id ? 'page' : undefined}
                      className={`flex min-h-control-sm items-center rounded-md px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${
                        state.page === entry.id
                          ? 'bg-surface-selected font-medium text-text'
                          : 'text-text hover:bg-surface-hover'
                      }`}
                    >
                      {entry.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 text-xs text-text-muted">Chưa có pattern</p>
            )}
          </div>
        </nav>

        <main className="min-w-0 flex-1 p-4 md:p-6">
          {state.page === 'tokens' ? (
            <TokensPage />
          ) : activeDemo ? (
            <div className="space-y-6">
              <h1 className="text-2xl font-semibold text-text">{activeDemo.title}</h1>
              <activeDemo.Component />
            </div>
          ) : (
            <div className="space-y-3">
              <h1 className="text-2xl font-semibold text-text">Không tìm thấy trang</h1>
              <p className="text-sm text-text-muted">
                Trang bạn yêu cầu không tồn tại trong hệ thống hiện tại.
              </p>
              <a
                href={pageHref('tokens')}
                onClick={(event) => navigateToPage(event, 'tokens')}
                className="inline-flex min-h-control-sm items-center text-sm font-medium text-text-link underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                Về trang Token
              </a>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
