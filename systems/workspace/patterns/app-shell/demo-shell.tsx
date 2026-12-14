import { useMemo, type ReactNode, type Ref } from 'react';
import {
  Calendar,
  CheckSquare,
  ClipboardCheck,
  Inbox,
  LayoutGrid,
  Plus,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { toast } from '@core/ui/toast/toast';
import { Toaster } from '@core/ui/toast/toaster';
import { demoHref } from '../demo';
import {
  AppShell,
  type AppShellBreadcrumb,
  type AppShellCommandGroup,
  type AppShellNavItem,
} from './app-shell';

export interface DemoShellProps {
  activeNavId:
    | 'app-shell'
    | 'record'
    | 'task'
    | 'transaction'
    | 'inbox'
    | 'calendar'
    | 'approval';
  breadcrumbs: AppShellBreadcrumb[];
  title: string;
  headingRef?: Ref<HTMLHeadingElement>;
  subtitle?: ReactNode;
  actions?: ReactNode;
  onCreateCustomer?: () => void;
  onCreateTask?: () => void;
  children: ReactNode;
}

const DEMO_USER = {
  name: 'Trần Minh Quân',
  role: 'Quản trị vận hành',
};

function navigateDemo(page: string) {
  window.location.assign(demoHref(page));
}

export function DemoShell({
  activeNavId,
  breadcrumbs,
  title,
  headingRef,
  subtitle,
  actions,
  onCreateCustomer,
  onCreateTask,
  children,
}: DemoShellProps) {
  const navItems: AppShellNavItem[] = useMemo(
    () => [
      {
        id: 'app-shell',
        label: 'Tổng quan',
        href: demoHref('patterns/app-shell'),
        icon: <LayoutGrid className="size-4" />,
      },
      {
        id: 'record',
        label: 'Khách hàng',
        href: demoHref('patterns/record-list'),
        icon: <Users className="size-4" />,
      },
      {
        id: 'task',
        label: 'Công việc',
        href: demoHref('patterns/task-list'),
        icon: <CheckSquare className="size-4" />,
      },
      {
        id: 'transaction',
        label: 'Đơn hàng',
        href: demoHref('patterns/transaction-overview'),
        icon: <ShoppingBag className="size-4" />,
      },
      {
        id: 'inbox',
        label: 'Hộp thư',
        href: demoHref('patterns/inbox'),
        icon: <Inbox className="size-4" />,
      },
      {
        id: 'calendar',
        label: 'Lịch',
        href: demoHref('patterns/calendar'),
        icon: <Calendar className="size-4" />,
      },
      {
        id: 'approval',
        label: 'Phê duyệt',
        href: demoHref('patterns/approval-queue'),
        icon: <ClipboardCheck className="size-4" />,
      },
    ],
    [],
  );

  const commandGroups: AppShellCommandGroup[] = useMemo(
    () => [
      {
        heading: 'Điều hướng',
        items: [
          {
            id: 'go-overview',
            label: 'Đi tới tổng quan',
            icon: <LayoutGrid aria-hidden="true" />,
            keywords: ['tong quan', 'trang chu'],
            onSelect: () => navigateDemo('patterns/app-shell'),
          },
          {
            id: 'go-customers',
            label: 'Đi tới khách hàng',
            icon: <Users aria-hidden="true" />,
            keywords: ['khach hang', 'ho so', 'doanh nghiep'],
            onSelect: () => navigateDemo('patterns/record-list'),
          },
          {
            id: 'go-tasks',
            label: 'Đi tới công việc',
            icon: <CheckSquare aria-hidden="true" />,
            keywords: ['cong viec', 'nhiem vu', 'bang'],
            onSelect: () => navigateDemo('patterns/task-list'),
          },
          {
            id: 'go-orders',
            label: 'Đi tới đơn hàng',
            icon: <ShoppingBag aria-hidden="true" />,
            keywords: ['don hang', 'giao dich', 'doanh thu'],
            onSelect: () => navigateDemo('patterns/transaction-overview'),
          },
          {
            id: 'go-inbox',
            label: 'Đi tới hộp thư',
            icon: <Inbox aria-hidden="true" />,
            keywords: ['hop thu', 'hoi thoai', 'tin nhan'],
            onSelect: () => navigateDemo('patterns/inbox'),
          },
          {
            id: 'go-calendar',
            label: 'Đi tới lịch',
            icon: <Calendar aria-hidden="true" />,
            keywords: ['lich', 'su kien', 'lich hen'],
            onSelect: () => navigateDemo('patterns/calendar'),
          },
          {
            id: 'go-approval',
            label: 'Đi tới phê duyệt',
            icon: <ClipboardCheck aria-hidden="true" />,
            keywords: ['phe duyet', 'de nghi chi', 'duyet'],
            onSelect: () => navigateDemo('patterns/approval-queue'),
          },
        ],
      },
      {
        heading: 'Tạo mới',
        items: [
          {
            id: 'create-customer',
            label: 'Tạo khách hàng',
            icon: <Plus aria-hidden="true" />,
            keywords: ['them khach hang'],
            onSelect: () => {
              if (onCreateCustomer) {
                onCreateCustomer();
              } else {
                toast.info('Mở biểu mẫu tạo khách hàng mới');
              }
            },
          },
          {
            id: 'create-task',
            label: 'Tạo công việc',
            icon: <Plus aria-hidden="true" />,
            keywords: ['them cong viec'],
            onSelect: () => {
              if (onCreateTask) {
                onCreateTask();
              } else {
                toast.info('Mở biểu mẫu tạo công việc mới');
              }
            },
          },
        ],
      },
    ],
    [onCreateCustomer, onCreateTask],
  );

  return (
    <>
      <AppShell
        brandName="Bàn làm việc"
        navItems={navItems}
        activeNavId={activeNavId}
        breadcrumbs={breadcrumbs}
        commandGroups={commandGroups}
        user={DEMO_USER}
        onProfile={() => toast.info('Đang mở hồ sơ tài khoản Trần Minh Quân')}
        onSignOut={() => toast.info('Đã đăng xuất phiên làm việc mẫu')}
        title={title}
        headingRef={headingRef}
        subtitle={subtitle}
        actions={actions}
      >
        {children}
      </AppShell>
      <Toaster />
    </>
  );
}
