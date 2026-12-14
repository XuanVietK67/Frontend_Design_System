import { useEffect, useState } from 'react';
import { FilePlus2, Settings, UserPlus, Users } from 'lucide-react';
import { Button } from '@core/ui/button/button';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from './command';

export const title = 'Bảng lệnh';

export default function CommandDemo() {
  const [open, setOpen] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  function runCommand(label: string) {
    setLastAction(label);
    setOpen(false);
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="cmd-dialog-section" className="space-y-3">
        <h2 id="cmd-dialog-section" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={() => setOpen(true)}>
            Mở bảng lệnh
          </Button>
          <span className="text-sm text-text-muted">
            Hoặc nhấn{' '}
            <kbd className="rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-text">
              Ctrl+K
            </kbd>{' '}
            /{' '}
            <kbd className="rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-text">
              ⌘K
            </kbd>
          </span>
        </div>
        {lastAction && (
          <p className="text-sm text-text-muted">Lệnh vừa chọn: {lastAction}</p>
        )}

        <CommandDialog open={open} onOpenChange={setOpen}>
          <CommandInput placeholder="Nhập lệnh hoặc tìm kiếm…" />
          <CommandList>
            <CommandEmpty>Không có kết quả</CommandEmpty>
            <CommandGroup heading="Gợi ý">
              <CommandItem onSelect={() => runCommand('Tạo khách hàng')}>
                <UserPlus aria-hidden="true" />
                <span>Tạo khách hàng</span>
                <CommandShortcut>C</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand('Tạo đơn hàng')}>
                <FilePlus2 aria-hidden="true" />
                <span>Tạo đơn hàng</span>
                <CommandShortcut>O</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Điều hướng">
              <CommandItem onSelect={() => runCommand('Đi tới khách hàng')}>
                <Users aria-hidden="true" />
                <span>Đi tới khách hàng</span>
                <CommandShortcut>G C</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runCommand('Đi tới cài đặt')}>
                <Settings aria-hidden="true" />
                <span>Đi tới cài đặt</span>
                <CommandShortcut>G S</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </section>

      <section aria-labelledby="cmd-inline-section" className="space-y-3">
        <h2 id="cmd-inline-section" className="text-lg font-semibold text-text">
          Nhúng trực tiếp
        </h2>
        <div className="max-w-md rounded-lg border border-border bg-surface-raised">
          <Command>
            <CommandInput placeholder="Nhập lệnh hoặc tìm kiếm…" />
            <CommandList>
              <CommandEmpty>Không có kết quả</CommandEmpty>
              <CommandGroup heading="Gợi ý">
                <CommandItem onSelect={() => setLastAction('Tạo khách hàng')}>
                  <UserPlus aria-hidden="true" />
                  <span>Tạo khách hàng</span>
                  <CommandShortcut>C</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => setLastAction('Tạo đơn hàng')}>
                  <FilePlus2 aria-hidden="true" />
                  <span>Tạo đơn hàng</span>
                  <CommandShortcut>O</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Điều hướng">
                <CommandItem onSelect={() => setLastAction('Đi tới khách hàng')}>
                  <Users aria-hidden="true" />
                  <span>Đi tới khách hàng</span>
                  <CommandShortcut>G C</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => setLastAction('Đi tới cài đặt')}>
                  <Settings aria-hidden="true" />
                  <span>Đi tới cài đặt</span>
                  <CommandShortcut>G S</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      </section>
    </div>
  );
}
