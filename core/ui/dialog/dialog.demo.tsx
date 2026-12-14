import { useState } from 'react';
import { Button } from '@core/ui/button/button';
import { Field } from '@core/ui/field/field';
import { Input } from '@core/ui/input/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog';

export const title = 'Hộp thoại';

export default function DialogDemo() {
  const [customerName, setCustomerName] = useState('Công ty Minh Anh');
  const [editOpen, setEditOpen] = useState(false);

  return (
    <div className="space-y-8">
      <section aria-labelledby="dialog-variants" className="space-y-3">
        <h2 id="dialog-variants" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="primary">Sửa khách hàng</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Sửa thông tin khách hàng</DialogTitle>
                <DialogDescription>
                  Cập nhật tên hiển thị cho khách hàng trong hệ thống quản trị.
                </DialogDescription>
              </DialogHeader>
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  setEditOpen(false);
                }}
              >
                <Field label="Tên khách hàng" required>
                  {(p) => (
                    <Input
                      {...p}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  )}
                </Field>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Hủy</Button>
                  </DialogClose>
                  <Button type="submit" variant="primary">
                    Lưu thay đổi
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="danger">Xóa đơn hàng</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Xóa 3 đơn hàng?</AlertDialogTitle>
                <AlertDialogDescription>
                  Thao tác này không thể hoàn tác. Toàn bộ dữ liệu và lịch sử thanh toán của 3 đơn
                  hàng đã chọn sẽ bị xóa vĩnh viễn.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Hủy</AlertDialogCancel>
                <AlertDialogAction variant="danger">Xóa 3 đơn hàng</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>

      <section aria-labelledby="dialog-sizes" className="space-y-3">
        <h2 id="dialog-sizes" className="text-lg font-semibold text-text">
          Kích thước
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Cỡ nhỏ (sm)</Button>
            </DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader>
                <DialogTitle>Đổi tên thư mục</DialogTitle>
                <DialogDescription>
                  Hộp thoại cỡ nhỏ phù hợp với biểu mẫu một trường ngắn.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Đóng</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Cỡ vừa (md)</Button>
            </DialogTrigger>
            <DialogContent size="md">
              <DialogHeader>
                <DialogTitle>Cấu hình xuất báo cáo</DialogTitle>
                <DialogDescription>
                  Hộp thoại cỡ mặc định cho biểu mẫu tiêu chuẩn gồm nhiều trường thông tin.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Đóng</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Cỡ lớn (lg)</Button>
            </DialogTrigger>
            <DialogContent size="lg" aria-describedby={undefined}>
              <DialogHeader>
                <DialogTitle>Xem trước hợp đồng khách hàng</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-text-muted">
                Hộp thoại cỡ lớn dành cho nội dung nhiều cột hoặc bản xem trước tài liệu.
              </p>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Đóng</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </section>
    </div>
  );
}
