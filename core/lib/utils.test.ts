import { describe, expect, it } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
  it('gộp class và bỏ giá trị falsy', () => {
    const off = Boolean(0);
    expect(cn('a', off && 'b', undefined, null, ['c', { d: true, e: false }])).toBe('a c d');
  });

  it('text-table thuộc nhóm font-size, không đè text-text-muted', () => {
    const out = cn('text-table', 'text-text-muted');
    expect(out).toContain('text-table');
    expect(out).toContain('text-text-muted');
  });

  it('text-table bị cỡ chữ sau đè và ngược lại', () => {
    expect(cn('text-table', 'text-sm')).toBe('text-sm');
    expect(cn('text-sm', 'text-table')).toBe('text-table');
  });

  it('h-control-* sau đè h-control-* trước', () => {
    expect(cn('h-control-md', 'h-control-lg')).toBe('h-control-lg');
  });

  it('px-control-x bị px-4 đè', () => {
    expect(cn('px-control-x', 'px-4')).toBe('px-4');
  });

  it('size-control-* sau đè size-control-* trước', () => {
    expect(cn('size-control-sm', 'size-control-md')).toBe('size-control-md');
  });

  it('min-h-control-* sau đè min-h-control-* trước', () => {
    expect(cn('min-h-control-md', 'min-h-control-lg')).toBe('min-h-control-lg');
  });

  it('h-row, h-header đè lẫn nhau theo nhóm h', () => {
    expect(cn('h-control-md', 'h-row')).toBe('h-row');
    expect(cn('h-row', 'h-header')).toBe('h-header');
  });
});
