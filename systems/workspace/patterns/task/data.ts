import type { Task, TaskActivity, TaskComment } from './task-utils';

export const SAMPLE_TASKS: Task[] = [
  {
    id: 'CV-101',
    title: 'Đối soát công nợ tháng 12 với nhóm khách hàng khu vực miền Nam',
    status: 'todo',
    priority: 'urgent',
    assignee: 'Nguyễn Thảo Vy',
    due: '2026-12-12',
    createdAt: '2026-12-08T08:30:00',
    description:
      'Tổng hợp bảng sao kê công nợ kỳ tháng 12, đối chiếu với phiếu xuất kho và gửi biên bản xác nhận cho 14 khách hàng doanh nghiệp trước ngày khóa sổ.',
  },
  {
    id: 'CV-102',
    title: 'Cập nhật mẫu hợp đồng khung cho kỳ tái ký quý I/2027',
    status: 'todo',
    priority: 'high',
    assignee: 'Phạm Đức Anh',
    due: '2026-12-16',
    createdAt: '2026-12-09T09:15:00',
    description:
      'Bổ sung điều khoản thanh toán điện tử và phụ lục chiết khấu theo sản lượng năm vào mẫu hợp đồng khung mới.',
  },
  {
    id: 'CV-103',
    title: 'Rà soát danh mục sản phẩm ngừng kinh doanh trên bảng giá nội bộ',
    status: 'todo',
    priority: 'medium',
    assignee: null,
    due: '2026-12-20',
    createdAt: '2026-12-10T14:20:00',
    description:
      'Kiểm tra tồn kho còn lại của các mã hàng ngừng nhập và gắn nhãn ngừng bán trên hệ thống đơn hàng.',
  },
  {
    id: 'CV-104',
    title: 'Chuẩn hóa quy trình bàn giao hồ sơ khách hàng mới giữa kinh doanh và vận hành',
    status: 'todo',
    priority: 'low',
    assignee: 'Đặng Quỳnh Chi',
    due: null,
    createdAt: '2026-12-06T10:00:00',
    description:
      'Lập danh sách kiểm tra đầu mục cần đủ khi chuyển khách hàng từ giai đoạn dùng thử sang chính thức.',
  },
  {
    id: 'CV-105',
    title: 'Xử lý chênh lệch tồn kho tại kho trung chuyển Bình Dương',
    status: 'in_progress',
    priority: 'urgent',
    assignee: 'Trần Minh Quân',
    due: '2026-12-13',
    createdAt: '2026-12-11T08:05:00',
    description:
      'Kiểm đếm lại 3 lô hàng lệch số lượng giữa phiếu kiểm kê cuối tuần và số liệu trên hệ thống.',
  },
  {
    id: 'CV-106',
    title: 'Triển khai bộ lọc nhanh theo tuyến giao hàng cho điều phối viên',
    status: 'in_progress',
    priority: 'high',
    assignee: 'Lê Hoàng Nam',
    due: '2026-12-15',
    createdAt: '2026-12-11T11:40:00',
    description:
      'Cho phép lọc đơn hàng chờ giao theo 6 tuyến cố định để rút ngắn thời gian phân xe buổi sáng.',
  },
  {
    id: 'CV-107',
    title: 'Cập nhật hạn mức tín dụng quý IV cho Công ty Cổ phần Minh Khang',
    status: 'in_progress',
    priority: 'medium',
    assignee: 'Ánh Nguyệt',
    due: '2026-12-18',
    createdAt: '2026-12-09T15:30:00',
    description:
      'Đánh giá lịch sử thanh toán 6 tháng gần nhất và trình duyệt đề xuất tăng hạn mức công nợ thêm 15%.',
  },
  {
    id: 'CV-108',
    title: 'Tổng hợp phản hồi chất lượng đóng gói đơn hàng tuyến liên tỉnh',
    status: 'in_progress',
    priority: 'low',
    assignee: 'Bùi Hải Đăng',
    due: '2026-12-22',
    createdAt: '2026-12-07T16:10:00',
    description:
      'Thu thập báo cáo hư hại bao bì trong tháng 11 và đề xuất tiêu chuẩn thùng carton mới cho hàng dễ vỡ.',
  },
  {
    id: 'CV-109',
    title: 'Kiểm tra báo cáo thuế giá trị gia tăng đầu ra tháng 11',
    status: 'in_review',
    priority: 'urgent',
    assignee: 'Nguyễn Thảo Vy',
    due: '2026-12-14',
    createdAt: '2026-12-12T09:00:00',
    description:
      'Đối chiếu hóa đơn điện tử đã phát hành với sổ cái kế toán trước khi nộp tờ khai định kỳ.',
  },
  {
    id: 'CV-110',
    title: 'Duyệt chính sách chiết khấu đơn hàng sỉ dịp cuối năm',
    status: 'in_review',
    priority: 'high',
    assignee: 'Trần Minh Quân',
    due: '2026-12-15',
    createdAt: '2026-12-12T13:20:00',
    description:
      'Xem xét biên lợi nhuận tối thiểu cho từng bậc chiết khấu từ 50 triệu đến 300 triệu đồng.',
  },
  {
    id: 'CV-111',
    title: 'Rà soát phân quyền truy cập báo cáo doanh thu chi nhánh',
    status: 'in_review',
    priority: 'medium',
    assignee: 'Phạm Đức Anh',
    due: '2026-12-17',
    createdAt: '2026-12-10T09:45:00',
    description:
      'Đảm bảo trưởng nhóm kinh doanh chỉ xem được số liệu của chi nhánh phụ trách, không xem chéo dữ liệu.',
  },
  {
    id: 'CV-112',
    title: 'Kiểm thử luồng xuất hóa đơn điện tử hàng loạt cuối ngày',
    status: 'in_review',
    priority: 'medium',
    assignee: null,
    due: '2026-12-19',
    createdAt: '2026-12-11T16:50:00',
    description:
      'Chạy thử với 200 đơn hoàn tất trong môi trường kiểm thử để đo thời gian xử lý và khả năng thử lại khi lỗi.',
  },
  {
    id: 'CV-113',
    title: 'Hoàn tất nhập dữ liệu lịch nghỉ lễ Tết Dương lịch của đội giao nhận',
    status: 'done',
    priority: 'medium',
    assignee: 'Đặng Quỳnh Chi',
    due: '2026-12-10',
    createdAt: '2026-12-04T08:15:00',
    description:
      'Cập nhật lịch trực và danh sách nhân sự dự phòng để không gián đoạn giao hàng nội thành.',
  },
  {
    id: 'CV-114',
    title: 'Gửi thông báo thay đổi biểu phí giao nhanh cho đại lý miền Trung',
    status: 'done',
    priority: 'high',
    assignee: 'Ánh Nguyệt',
    due: '2026-12-11',
    createdAt: '2026-12-05T10:30:00',
    description:
      'Phát hành thông báo chính thức qua email và xác nhận đã tiếp nhận từ 18 đại lý khu vực Đà Nẵng – Huế.',
  },
  {
    id: 'CV-115',
    title: 'Khóa sổ tồn kho đầu kỳ tháng 12 tại kho Hà Nội',
    status: 'done',
    priority: 'high',
    assignee: 'Lê Hoàng Nam',
    due: '2026-12-08',
    createdAt: '2026-12-03T07:50:00',
    description:
      'Xác nhận số dư đầu kỳ khớp biên bản kiểm kê cuối tháng 11 và lưu trữ chữ ký kế toán kho.',
  },
  {
    id: 'CV-116',
    title: 'Dọn dẹp danh sách tài khoản cộng tác viên đã ngừng hoạt động',
    status: 'done',
    priority: 'low',
    assignee: 'Bùi Hải Đăng',
    due: '2026-12-09',
    createdAt: '2026-12-02T14:00:00',
    description:
      'Thu hồi quyền đăng nhập của 11 tài khoản không phát sinh hoạt động quá 90 ngày theo chính sách bảo mật.',
  },
];

export const SAMPLE_TASK_ACTIVITIES: TaskActivity[] = [
  {
    id: 'act-1',
    actor: 'Nguyễn Thảo Vy',
    timestamp: '2026-12-13T16:40:00',
    summary: 'Đã cập nhật bảng đối chiếu công nợ đợt 2 cho 9 khách hàng.',
  },
  {
    id: 'act-2',
    actor: 'Trần Minh Quân',
    timestamp: '2026-12-11T10:15:00',
    summary: 'Đặt độ ưu tiên thành Khẩn cấp để kịp lịch khóa sổ giữa tháng.',
  },
  {
    id: 'act-3',
    actor: 'Phạm Đức Anh',
    timestamp: '2026-12-09T09:20:00',
    summary: 'Gắn người phụ trách là Nguyễn Thảo Vy.',
  },
  {
    id: 'act-4',
    actor: 'Trần Minh Quân',
    timestamp: '2026-12-08T08:30:00',
    summary: 'Đã tạo công việc CV-101.',
  },
];

export const SAMPLE_TASK_COMMENTS: TaskComment[] = [
  {
    id: 'cmt-1',
    author: 'Nguyễn Thảo Vy',
    timestamp: '2026-12-13T16:45:00',
    content:
      'Hiện còn 2 doanh nghiệp chưa gửi lại biên bản ký xác nhận. Đã gọi nhắc đầu mối kế toán hẹn trả trước 11h ngày mai.',
  },
  {
    id: 'cmt-2',
    author: 'Trần Minh Quân',
    timestamp: '2026-12-11T10:20:00',
    content:
      'Ưu tiên xử lý xong nhóm khách hàng có giá trị công nợ trên 200 triệu trước khi chốt báo cáo tuần.',
  },
];
