import contractMarkdown from '@core/tokens/contract.md?raw';
import { parseContract } from '../../../scripts/contract.mjs';

const contract = parseContract(contractMarkdown);

const colorTokens = contract.tokens.filter((t) => t.group === 'color');
const radiusTokens = contract.tokens.filter((t) => t.group === 'radius');
const shadowTokens = contract.tokens.filter((t) => t.group === 'shadow');
const densityTokens = contract.tokens.filter((t) => t.group === 'density');

const TYPE_SCALE = [
  { key: 'xs', sizeVar: '--ds-font-size-xs', leadingVar: '--ds-leading-xs' },
  { key: 'sm', sizeVar: '--ds-font-size-sm', leadingVar: '--ds-leading-sm' },
  { key: 'base', sizeVar: '--ds-font-size-base', leadingVar: '--ds-leading-base' },
  { key: 'lg', sizeVar: '--ds-font-size-lg', leadingVar: '--ds-leading-lg' },
  { key: 'xl', sizeVar: '--ds-font-size-xl', leadingVar: '--ds-leading-xl' },
  { key: '2xl', sizeVar: '--ds-font-size-2xl', leadingVar: '--ds-leading-2xl' },
  { key: '3xl', sizeVar: '--ds-font-size-3xl', leadingVar: '--ds-leading-3xl' },
];

const VIETNAMESE_SAMPLE = 'Tiếng Việt có dấu: ắ ằ ẳ ẵ ặ ể ễ ộ ợ ữ';

export function TokensPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-text">Token</h1>
        <p className="text-sm text-text-muted">
          Toàn bộ biến ngữ nghĩa theo hợp đồng chung, tự cập nhật khi đổi hệ thống hoặc chế độ hiển thị.
        </p>
      </div>

      <section aria-labelledby="heading-colors" className="space-y-4">
        <h2 id="heading-colors" className="text-lg font-semibold text-text">
          Màu sắc ({colorTokens.length})
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {colorTokens.map((token) => (
            <div
              key={token.name}
              className="flex items-center gap-3 rounded-md border border-border bg-surface-raised p-3"
            >
              <div
                aria-hidden="true"
                className="h-10 w-10 shrink-0 rounded-sm border border-border"
                style={{ backgroundColor: `var(${token.name})` }}
              />
              <div className="min-w-0">
                <p className="break-all font-mono text-xs font-medium text-text">{token.name}</p>
                <p className="text-xs text-text-muted">
                  {token.themed ? 'Đổi theo theme' : 'Cố định'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="heading-type" className="space-y-4">
        <h2 id="heading-type" className="text-lg font-semibold text-text">
          Thang chữ
        </h2>
        <div className="divide-y divide-border rounded-md border border-border bg-surface-raised">
          {TYPE_SCALE.map((item) => (
            <div key={item.key} className="space-y-1 p-4">
              <p className="font-mono text-xs text-text-muted">
                {item.sizeVar} / {item.leadingVar}
              </p>
              <p
                className="break-words text-text"
                style={{
                  fontSize: `var(${item.sizeVar})`,
                  lineHeight: `var(${item.leadingVar})`,
                }}
              >
                {VIETNAMESE_SAMPLE}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="heading-radius" className="space-y-4">
        <h2 id="heading-radius" className="text-lg font-semibold text-text">
          Bo góc
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {radiusTokens.map((token) => (
            <div
              key={token.name}
              className="space-y-2 rounded-md border border-border bg-surface-raised p-3"
            >
              <div
                aria-hidden="true"
                className="h-12 w-full border border-border-strong bg-surface-muted"
                style={{ borderRadius: `var(${token.name})` }}
              />
              <p className="break-all font-mono text-xs text-text">{token.name}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="heading-shadow" className="space-y-4">
        <h2 id="heading-shadow" className="text-lg font-semibold text-text">
          Đổ bóng
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {shadowTokens.map((token) => (
            <div
              key={token.name}
              className="rounded-lg border border-border bg-surface-raised p-4"
              style={{ boxShadow: `var(${token.name})` }}
            >
              <p className="break-all font-mono text-xs text-text">{token.name}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="heading-density" className="space-y-4">
        <h2 id="heading-density" className="text-lg font-semibold text-text">
          Mật độ
        </h2>
        <div className="space-y-3 rounded-md border border-border bg-surface-raised p-4">
          {densityTokens.map((token) => {
            if (token.name === '--ds-control-px') {
              return (
                <div key={token.name} className="flex flex-wrap items-center gap-3">
                  <div
                    className="inline-flex h-control-md items-center rounded-md border border-border-strong bg-surface-muted text-sm text-text"
                    style={{
                      paddingLeft: `var(${token.name})`,
                      paddingRight: `var(${token.name})`,
                    }}
                  >
                    Đệm ngang điều khiển
                  </div>
                  <span className="break-all font-mono text-xs text-text-muted">{token.name}</span>
                </div>
              );
            }

            if (token.name === '--ds-font-size-table') {
              return (
                <div key={token.name} className="flex flex-wrap items-center gap-3">
                  <p
                    className="rounded-md border border-border bg-surface-muted px-control-x py-1.5 text-text tabular-nums"
                    style={{ fontSize: `var(${token.name})` }}
                  >
                    Dòng dữ liệu bảng mẫu · 1.234.567 ₫ · 14/12/2026
                  </p>
                  <span className="break-all font-mono text-xs text-text-muted">{token.name}</span>
                </div>
              );
            }

            return (
              <div key={token.name} className="flex flex-wrap items-center gap-3">
                <div
                  className="flex min-w-32 items-center rounded-md border border-border-strong bg-surface-muted px-control-x text-sm text-text"
                  style={{ height: `var(${token.name})` }}
                >
                  Mẫu chiều cao
                </div>
                <span className="break-all font-mono text-xs text-text-muted">{token.name}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
