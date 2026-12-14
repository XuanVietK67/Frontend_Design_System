'use client';

import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDate, formatVnd } from '@core/lib/format';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@core/ui/table/table';
import type { RevenuePoint } from './transaction-utils';

export interface RevenueChartProps {
  data: RevenuePoint[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
    payload?: RevenuePoint;
  }>;
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

function formatAxisMillions(value: number): string {
  if (value === 0) return '0';
  return `${Math.round(value / 1_000_000)} tr`;
}

function RevenueTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  const point = entry?.payload;
  const value = typeof entry?.value === 'number' ? entry.value : point?.revenue;
  if (!point || value === undefined) return null;

  return (
    <div className="rounded-md border border-border bg-surface-raised px-3 py-2 text-xs shadow-md">
      <p className="text-text-muted tabular-nums">{formatDate(point.date)}</p>
      <p className="mt-0.5 font-semibold text-text tabular-nums">{formatVnd(value)}</p>
    </div>
  );
}

export function RevenueChart({ data }: RevenueChartProps) {
  const summary = useMemo(() => {
    if (data.length === 0) {
      return 'Doanh thu 30 ngày: chưa có dữ liệu';
    }
    const total = data.reduce((sum, item) => sum + item.revenue, 0);
    const peak = data.reduce(
      (best, item) => (item.revenue > best.revenue ? item : best),
      data[0],
    );
    return `Doanh thu 30 ngày: tổng ${formatVnd(total)}, cao nhất ${formatDate(peak.date)}: ${formatVnd(peak.revenue)}`;
  }, [data]);

  return (
    <figure className="space-y-3 rounded-lg border border-border bg-surface-raised p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <figcaption className="text-base font-semibold text-text">
          Doanh thu theo ngày
        </figcaption>
        <p className="text-xs text-text-muted tabular-nums">{summary}</p>
      </div>

      <div role="img" aria-label={summary} className="h-64 w-full min-w-0">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 640, height: 256 }}
        >
          <AreaChart
            data={data}
            accessibilityLayer={false}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--ds-border)"
            />
            <XAxis
              dataKey="date"
              tickFormatter={formatShortDate}
              tick={{ fill: 'var(--ds-text-muted)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--ds-border)' }}
              tickLine={{ stroke: 'var(--ds-border)' }}
              minTickGap={24}
            />
            <YAxis
              tickFormatter={formatAxisMillions}
              tick={{ fill: 'var(--ds-text-muted)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip
              cursor={{ stroke: 'var(--ds-border)' }}
              content={<RevenueTooltip />}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--ds-action-primary)"
              strokeWidth={2}
              fill="var(--ds-action-primary)"
              fillOpacity={0.15}
              isAnimationActive={false}
              activeDot={{
                r: 4,
                fill: 'var(--ds-action-primary)',
                stroke: 'var(--ds-surface-raised)',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <details className="rounded-md border border-border bg-surface p-3">
        <summary className="cursor-pointer rounded-sm text-sm font-medium text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
          Xem số liệu theo ngày
        </summary>
        <div className="mt-3">
          <Table label="Doanh thu theo ngày" aria-label="Doanh thu theo ngày">
            <TableHeader>
              <TableRow>
                <TableHead>Ngày</TableHead>
                <TableHead numeric>Doanh thu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((point) => (
                <TableRow key={point.date}>
                  <TableCell className="tabular-nums whitespace-nowrap">
                    {formatDate(point.date)}
                  </TableCell>
                  <TableCell numeric>{formatVnd(point.revenue)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </details>
    </figure>
  );
}
