import { Button } from '@core/ui/button/button';
import { toast } from './toast';
import { Toaster } from './toaster';

export const title = 'Thông báo nhanh';

export default function ToastDemo() {
  return (
    <div className="space-y-8">
      <Toaster />

      <section aria-labelledby="toast-variants" className="space-y-3">
        <h2 id="toast-variants" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            onClick={() =>
              toast.success('Đã lưu thay đổi', {
                description: 'Thông tin hồ sơ khách hàng đã được cập nhật.',
              })
            }
          >
            Lưu thay đổi
          </Button>

          <Button
            variant="outline"
            onClick={() =>
              toast('Đã xóa nhãn', {
                description: 'Nhãn đã được gỡ khỏi bản ghi.',
                action: {
                  label: 'Hoàn tác',
                  onClick: () => toast.info('Đã khôi phục nhãn'),
                },
              })
            }
          >
            Xóa nhãn
          </Button>

          <Button
            variant="outline"
            onClick={() =>
              toast.info('Đang đồng bộ dữ liệu', {
                description: 'Hệ thống đang cập nhật 24 đơn hàng mới.',
              })
            }
          >
            Thông tin
          </Button>

          <Button
            variant="outline"
            onClick={() =>
              toast.warning('Sắp đạt giới hạn gói', {
                description: 'Bạn đã dùng 90% dung lượng lưu trữ tài liệu.',
              })
            }
          >
            Cảnh báo
          </Button>

          <Button
            variant="danger"
            onClick={() =>
              toast.error('Không thể gửi hóa đơn', {
                description: 'Kết nối tới dịch vụ thư điện tử bị gián đoạn. Hãy thử lại sau.',
              })
            }
          >
            Báo lỗi
          </Button>
        </div>
      </section>
    </div>
  );
}
