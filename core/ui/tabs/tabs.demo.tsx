import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

export const title = 'Thẻ chuyển mục';

export default function TabsDemo() {
  return (
    <div className="space-y-8">
      <section aria-labelledby="tabs-line" className="space-y-3">
        <h2 id="tabs-line" className="text-lg font-semibold text-text">
          Biến thể
        </h2>

        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-text-muted">Đường gạch (line)</p>
            <Tabs defaultValue="overview">
              <TabsList variant="line" aria-label="Thông tin khách hàng">
                <TabsTrigger value="overview">Tổng quan</TabsTrigger>
                <TabsTrigger value="activity">Hoạt động</TabsTrigger>
                <TabsTrigger value="history">
                  Lịch sử thay đổi và nhật ký hoạt động của khách hàng
                </TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="rounded-md border border-border bg-surface-raised p-4">
                Tóm tắt thông tin liên hệ, hạn mức tín dụng và người phụ trách hiện tại.
              </TabsContent>
              <TabsContent value="activity" className="rounded-md border border-border bg-surface-raised p-4">
                Danh sách cuộc gọi, ghi chú nội bộ và email trao đổi gần đây.
              </TabsContent>
              <TabsContent value="history" className="rounded-md border border-border bg-surface-raised p-4">
                Toàn bộ lịch sử chỉnh sửa dữ liệu và nhật ký thao tác theo mốc thời gian.
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-text-muted">Phân đoạn (segmented)</p>
            <Tabs defaultValue="day">
              <TabsList variant="segmented" aria-label="Khoảng thời gian thống kê">
                <TabsTrigger value="day">Theo ngày</TabsTrigger>
                <TabsTrigger value="week">Theo tuần</TabsTrigger>
                <TabsTrigger value="month">Theo tháng</TabsTrigger>
              </TabsList>
              <TabsContent value="day" className="rounded-md border border-border bg-surface-raised p-4">
                Doanh thu tổng hợp theo từng khung giờ trong ngày hôm nay.
              </TabsContent>
              <TabsContent value="week" className="rounded-md border border-border bg-surface-raised p-4">
                So sánh doanh thu và số đơn hàng giữa các ngày trong tuần.
              </TabsContent>
              <TabsContent value="month" className="rounded-md border border-border bg-surface-raised p-4">
                Báo cáo doanh thu lũy kế và tỷ lệ hoàn thành mục tiêu tháng.
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      <section aria-labelledby="tabs-states" className="space-y-3">
        <h2 id="tabs-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>
        <Tabs defaultValue="general">
          <TabsList variant="line" aria-label="Cấu hình tài khoản">
            <TabsTrigger value="general">Thông tin chung</TabsTrigger>
            <TabsTrigger value="permissions">Phân quyền</TabsTrigger>
            <TabsTrigger value="integrations" disabled>
              Tích hợp (đang khóa)
            </TabsTrigger>
          </TabsList>
          <TabsContent value="general" className="rounded-md border border-border bg-surface-raised p-4">
            Thiết lập tên tổ chức, múi giờ và ngôn ngữ hiển thị mặc định.
          </TabsContent>
          <TabsContent value="permissions" className="rounded-md border border-border bg-surface-raised p-4">
            Quản lý vai trò truy cập cho từng nhóm thành viên.
          </TabsContent>
          <TabsContent value="integrations" className="rounded-md border border-border bg-surface-raised p-4">
            Mục này tạm khóa do chưa kích hoạt gói kết nối API.
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
