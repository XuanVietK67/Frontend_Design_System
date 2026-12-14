import { Badge } from './design-system/core/ui/badge/badge';
import { Button } from './design-system/core/ui/button/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './design-system/core/ui/dialog/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './design-system/core/ui/select/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './design-system/core/ui/tabs/tabs';
import { RecordList } from './design-system/systems/workspace/patterns/record/record-list';
import type { Customer } from './design-system/systems/workspace/patterns/record/record-utils';

const customers: Customer[] = [
  {
    id: 'kh-01',
    name: 'Công ty TNHH Minh Khôi',
    contact: 'Nguyễn Thị Lan Anh',
    email: 'lananh@example.vn',
    phone: '0914280512',
    status: 'active',
    owner: 'Phạm Quốc Huy',
    revenue: 184_500_000,
    createdAt: '2026-11-18',
    industry: 'Bán buôn',
    taxCode: '0318452109',
    address: '42 Nguyễn Đình Chiểu, Quận 1, TP. Hồ Chí Minh',
  },
];

function App() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Khách hàng</h1>
      <div className="flex items-center gap-2">
        <Button>Lưu thay đổi</Button>
        <Badge variant="success">Đang hợp tác</Badge>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">Mở hộp thoại</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Xác nhận</DialogTitle>
              <DialogDescription>Nội dung hộp thoại.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
        <Select defaultValue="a">
          <SelectTrigger aria-label="Chọn nhóm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Nhóm A</SelectItem>
            <SelectItem value="b">Nhóm B</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Tabs defaultValue="list">
        <TabsList>
          <TabsTrigger value="list">Danh sách</TabsTrigger>
          <TabsTrigger value="board">Bảng</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <RecordList
            customers={customers}
            status="ready"
            detailHref={(id) => `#/khach-hang/${id}`}
            overviewHref="#/tong-quan"
          />
        </TabsContent>
        <TabsContent value="board">Bảng</TabsContent>
      </Tabs>
    </main>
  );
}

export default App;
