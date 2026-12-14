import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@core/ui/button/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@core/ui/dialog/dialog';
import { Field } from '@core/ui/field/field';
import { Input } from '@core/ui/input/input';
import { toast } from '@core/ui/toast/toast';
import { DemoShell } from '../app-shell/demo-shell';
import { DEMO_RETRY_MS, demoHref, demoStatus, type DemoStatus } from '../demo';
import { SAMPLE_CUSTOMERS } from './demo-data';
import { RecordList } from './record-list';
import { isValidPhone, type Customer } from './record-utils';

export const title = 'Khách hàng';

interface CreateErrors {
  name?: string;
  contact?: string;
  phone?: string;
}

export default function RecordListDemo() {
  const [status, setStatus] = useState<DemoStatus>(() => demoStatus());
  const [customers, setCustomers] = useState<Customer[]>(() => SAMPLE_CUSTOMERS);
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<CreateErrors>({});

  const retryTimerRef = useRef<number | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const contactRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
    };
  }, []);

  function handleRetry() {
    setStatus('loading');
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
    }
    retryTimerRef.current = window.setTimeout(() => {
      setStatus('ready');
      retryTimerRef.current = null;
    }, DEMO_RETRY_MS);
  }

  function handleDeleteCustomers(ids: string[]) {
    const idSet = new Set(ids);
    setCustomers((prev) => prev.filter((item) => !idSet.has(item.id)));
  }

  function handleUpdatePhone(customerId: string, nextPhone: string) {
    setCustomers((prev) =>
      prev.map((item) => (item.id === customerId ? { ...item, phone: nextPhone } : item)),
    );
  }

  function openCreateDialog() {
    setName('');
    setContact('');
    setPhone('');
    setErrors({});
    setCreateOpen(true);
  }

  function handleCreateSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: CreateErrors = {
      name: name.trim() ? undefined : 'Nhập tên khách hàng',
      contact: contact.trim() ? undefined : 'Nhập tên người liên hệ',
      phone: isValidPhone(phone) ? undefined : 'Số điện thoại cần 10 chữ số',
    };
    setErrors(nextErrors);

    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.contact) {
      contactRef.current?.focus();
      return;
    }
    if (nextErrors.phone) {
      phoneRef.current?.focus();
      return;
    }

    const newCustomer: Customer = {
      id: `kh-${customers.length + 1}`,
      name: name.trim(),
      contact: contact.trim(),
      email: 'lienhe@doanhnghiep.example.vn',
      phone: phone.trim(),
      status: 'onboarding',
      owner: 'Trần Minh Quân',
      revenue: 0,
      createdAt: '2026-12-14',
      industry: 'Thương mại tổng hợp',
      taxCode: '0319000123',
      address: 'TP. Hồ Chí Minh',
    };

    setCustomers((prev) => [newCustomer, ...prev]);
    setStatus('ready');
    setCreateOpen(false);
    toast.success(`Đã tạo khách hàng ${newCustomer.name}`);
  }

  return (
    <DemoShell
      activeNavId="record"
      breadcrumbs={[{ label: 'Khách hàng' }]}
      title="Khách hàng"
      actions={
        <Button variant="primary" onClick={openCreateDialog}>
          <Plus aria-hidden="true" className="size-4" />
          Tạo khách hàng
        </Button>
      }
      onCreateCustomer={openCreateDialog}
    >
      <RecordList
        customers={customers}
        status={status}
        detailHref={(customerId) =>
          `${demoHref('patterns/record-detail')}&id=${encodeURIComponent(customerId)}`
        }
        overviewHref={demoHref('patterns/app-shell')}
        onRetry={handleRetry}
        onCreate={openCreateDialog}
        onDeleteCustomers={handleDeleteCustomers}
        onUpdatePhone={handleUpdatePhone}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tạo khách hàng mới</DialogTitle>
            <DialogDescription>
              Nhập thông tin cơ bản để thêm doanh nghiệp vào danh sách theo dõi.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} noValidate className="space-y-4">
            <Field label="Tên khách hàng" required error={errors.name}>
              {(controlProps) => (
                <Input
                  {...controlProps}
                  ref={nameRef}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              )}
            </Field>

            <Field label="Người liên hệ" required error={errors.contact}>
              {(controlProps) => (
                <Input
                  {...controlProps}
                  ref={contactRef}
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                />
              )}
            </Field>

            <Field
              label="Số điện thoại"
              required
              hint="Gồm 10 chữ số, bắt đầu bằng 0."
              error={errors.phone}
            >
              {(controlProps) => (
                <Input
                  {...controlProps}
                  ref={phoneRef}
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              )}
            </Field>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Hủy</Button>
              </DialogClose>
              <Button type="submit" variant="primary">
                Tạo khách hàng
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DemoShell>
  );
}
