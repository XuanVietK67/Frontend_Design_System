// Server Component: không có directive. Component tương tác của design system tự có "use client".
import { Badge } from '../design-system/core/ui/badge/badge';
import { Button } from '../design-system/core/ui/button/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../design-system/core/ui/dialog/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../design-system/core/ui/select/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../design-system/core/ui/tabs/tabs';
import { tabsListVariants } from '../design-system/core/ui/tabs/tabs-variants';
import { Records } from './records';
import { Shell } from './shell';

export default function Home() {
  // Gọi ở server: chứng minh tabs-variants.ts không còn kéo createContext.
  const tabsListClass = tabsListVariants();
  return (
    <Shell>
    <main className="p-6">
      <h1 className="text-2xl font-semibold" data-tabs-class={tabsListClass}>
        Khách hàng
      </h1>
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
          <Records />
        </TabsContent>
        <TabsContent value="board">Bảng</TabsContent>
      </Tabs>
    </main>
    </Shell>
  );
}
