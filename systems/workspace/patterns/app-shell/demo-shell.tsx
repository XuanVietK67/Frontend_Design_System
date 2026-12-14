import { useMemo, type ReactNode } from 'react';
import {
  CheckSquare,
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
  activeNavId: 'app-shell' | 'record' | 'task' | 'transaction';
  breadcrumbs: AppShellBreadcrumb[];
  title: string;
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
        subtitle={subtitle}
        actions={actions}
      >
        {children}
      </AppShell>
      <Toaster />
    </>
  );
}
