# Đặc tả dự án: Claude Artifact Templates với Design System theo nghiệp vụ

> **Trạng thái:** Bản đặc tả định hướng (v0.1) — tổng hợp từ các nội dung đã thảo luận.  
> **Mục tiêu:** Tạo thư viện template cho Claude Artifacts theo từng nhóm nghiệp vụ, trong đó mỗi template có ngữ cảnh sản phẩm và Design System nhất quán, đủ chi tiết để AI coding agent có thể tạo, mở rộng và kiểm tra giao diện.

## 1. Bối cảnh và mục tiêu

### 1.1. Vấn đề cần giải quyết

Khi xây dựng nhiều ứng dụng/frontend bằng React hoặc Next.js, nhất là với Claude Code và Codex, giao diện dễ rơi vào tình trạng:

- Mỗi dự án hoặc mỗi agent dùng màu, typography, spacing, layout và thành phần UI khác nhau.
- UI có thể đẹp ở từng màn hình nhưng thiếu tính nhất quán trên toàn ứng dụng.
- Các quyết định UX (loading, empty, error, confirmation, responsive...) không được chuẩn hóa.
- Khó tái sử dụng thiết kế và khó đánh giá chất lượng giao diện một cách có hệ thống.
- Prompt đơn lẻ không đủ làm "nguồn sự thật" cho định hướng thiết kế dài hạn.

### 1.2. Mục tiêu sản phẩm

Xây dựng một **thư viện Claude Artifact Templates** có thể lựa chọn theo **nghiệp vụ** và **phong cách giao diện**. Mỗi template phải gồm **6 lớp**:

1. **Product Context** — ngữ cảnh nghiệp vụ, đối tượng và mục tiêu sử dụng.
2. **Design Guidelines** — nguyên tắc và quy tắc ra quyết định thiết kế.
3. **Design Tokens** — các giá trị thiết kế được chuẩn hóa và có thể đổi theme.
4. **UI Components** — thư viện thành phần giao diện tái sử dụng.
5. **UI Patterns & Layouts** — mẫu bố cục và luồng tương tác theo nghiệp vụ.
6. **Validation** — tiêu chí và công cụ đánh giá chất lượng.

> Trước đây chúng ta mô tả Design System thành 5 tầng (Guidelines → Tokens → Components → Patterns → Validation). Với mục tiêu hiện tại, bổ sung **Product Context** thành lớp định hướng bên trên, tạo thành mô hình **6 lớp**.

### 1.3. Nguyên tắc kiến trúc

- **Tách nghiệp vụ khỏi phong cách:** Một nghiệp vụ có thể có nhiều visual themes; một theme có thể được dùng cho nhiều nghiệp vụ nếu phù hợp.
- **Một nguồn định nghĩa chung (single source of truth):** Hạn chế viết cùng một quy tắc ở nhiều file không đồng bộ.
- **Reuse before reinvent:** Ưu tiên tokens, components và patterns có sẵn; chỉ mở rộng khi thực sự cần.
- **Semantic-first:** Dùng tên token theo vai trò (`primary`, `destructive`, `muted`, `surface`) thay vì màu cứng (`blue-600`, `#...`) trong component.
- **Agent-friendly:** File tài liệu phải chỉ rõ nguồn đọc, quy tắc bắt buộc và checklist xác minh.
- **Portable:** Phân tách phần cốt lõi React với framework-specific logic để dễ dùng cho React + Vite và Next.js.
- **Artifact-compatible:** Cần có bước đóng gói/biên dịch phù hợp với môi trường Claude Artifacts; không mặc định mọi dependency của một repository React chạy trực tiếp trong Artifact.

---

## 2. Khái niệm: Template, Design System và Theme

| Khái niệm | Nội dung | Ví dụ |
|---|---|---|
| **Product Context** | Người dùng là ai, công việc cần làm, dữ liệu và ràng buộc nghiệp vụ | CRM cho sales, quản trị đơn hàng, analytics dashboard |
| **Design Guidelines** | Quy tắc để đưa ra quyết định UI/UX | Rõ ràng hơn trang trí, nhất quán hơn mới lạ |
| **Design Tokens** | Bộ biến màu, font, spacing, radius, shadow, motion | `--color-primary`, `--space-4` |
| **UI Components** | Thành phần tái sử dụng | Button, Input, Dialog, DataTable |
| **UI Patterns & Layouts** | Cách tổ chức nhiều thành phần thành một trải nghiệm | CRUD list/detail, filterable dashboard, multi-step form |
| **Validation** | Cách kiểm tra tuân thủ và chất lượng | Storybook, a11y checks, visual regression, manual review |
| **Theme** | Một cấu hình biểu đạt thị giác dựa trên tokens | Minimal Light, Enterprise Dense, Editorial |
| **Artifact Template** | Bộ cấu hình, code và tài liệu đủ để tạo một Claude Artifact cho một trường hợp sử dụng | Sales CRM Dashboard / Enterprise Dense |

**Lưu ý:** Theme **không đồng nghĩa** Design System. Theme chủ yếu thay đổi cách hiển thị; Design System còn quy định hành vi, cấu trúc, nguyên tắc và chất lượng.

---

## 3. Sáu lớp bắt buộc trong mỗi Artifact Template

### 3.1. Product Context — Định hướng nghiệp vụ

**Câu hỏi phải trả lời:** Đang xây dựng sản phẩm gì, cho ai, nhằm đạt kết quả gì?

**Nội dung:**

- **Domain / Business Type:** CRM, analytics, commerce, operations, education, finance... 
- **Target Users / Personas:** Vai trò, trình độ và hành vi của người dùng.
- **Primary Jobs-to-be-Done (JTBD):** Những tác vụ quan trọng nhất.
- **Core Workflows:** Các bước hoàn thành tác vụ từ đầu đến cuối.
- **Information Architecture:** Module, menu, điều hướng, cấp bậc thông tin.
- **Data Entities:** Đối tượng dữ liệu quan trọng (customer, order, invoice...).
- **Business Constraints:** Quyền truy cập, quy định, tính nhạy cảm dữ liệu, deadline, tính chính xác.
- **Success Metrics:** Các chỉ số đánh giá hiệu quả UX và nghiệp vụ.
- **Visual Direction:** Mức độ trang trọng, thông tin dày/thoáng, cảm giác thương hiệu.

**File gợi ý:** `PRODUCT.md`.

Ví dụ: CRM dành cho sales cần ưu tiên tìm kiếm khách hàng, cập nhật pipeline và follow-up; analytics dashboard lại ưu tiên độ rõ ràng của KPI, khoảng thời gian, bộ lọc và dữ liệu so sánh.

### 3.2. Design Guidelines — Bộ quy tắc ra quyết định

**Vấn đề giải quyết:** Giảm quyết định tùy hứng, design drift, UI/UX bất nhất giữa màn hình, developer và coding agent.

Chia thành 8 nhóm:

| Nhóm | Cần quy định | Keywords |
|---|---|---|
| **1. Design Principles** | Ưu tiên cốt lõi: clarity, consistency, simplicity, efficiency | Design philosophy, design values, north star |
| **2. Visual Guidelines** | Visual hierarchy, alignment, whitespace, information density | Gestalt, grid, visual language |
| **3. Interaction Guidelines** | Hover, focus, disabled, loading, feedback, transitions, undo | Affordance, micro-interactions, state transitions |
| **4. UX Guidelines** | Navigation, forms, error prevention/recovery, data states | Usability heuristics, user flows, cognitive load |
| **5. Content Guidelines** | Labels, empty/error copy, terminology, voice & tone | UX writing, microcopy, localization |
| **6. Accessibility** | Keyboard, focus, contrast, semantic HTML, screen reader | WCAG, a11y, ARIA |
| **7. Responsive Guidelines** | Cách UI đổi hành vi trên mobile/tablet/desktop | Mobile-first, reflow, container queries |
| **8. Governance Rules** | Quy trình thêm token/component, ngoại lệ, review và versioning | Design Ops, design debt, contribution guidelines |

**Cách viết quy tắc:** Ưu tiên câu kiểm chứng được; chẳng hạn:

- *Nguyên tắc mơ hồ:* "UI phải đơn giản."
- *Quy tắc hành động:* "Mỗi khu vực tác vụ cần một primary action rõ ràng; hành động phụ có độ nhấn thấp hơn."
- *Nguyên tắc mơ hồ:* "UX tốt."
- *Quy tắc hành động:* "Mọi view tải dữ liệu cần xử lý loading, empty, error và success states phù hợp."

**File gợi ý:** `DESIGN.md` (tóm tắt), `guidelines/*.md` (chi tiết), `AGENTS.md` (quy tắc AI agent), `CLAUDE.md` nếu dùng Claude Code.

**Phân vai tài liệu:**

- `DESIGN.md`: *cần thiết kế như thế nào và tại sao*.
- `AGENTS.md` / `CLAUDE.md`: *agent phải đọc gì, làm gì, tránh gì, kiểm tra gì*.

### 3.3. Design Tokens — Ngôn ngữ thị giác dạng mã

**Vấn đề giải quyết:** Tránh hardcode, hỗ trợ đổi theme nhanh và bảo đảm các giá trị thiết kế đồng bộ.

Các nhóm tokens:

- **Color:** background, foreground, primary, secondary, muted, accent, border, destructive, success, warning.
- **Typography:** font family, type scale, font weight, line height, letter spacing.
- **Spacing:** ví dụ scale 4 / 8 / 12 / 16 / 24 / 32 / 48 px.
- **Radius:** ví dụ 6 / 10 / 14 px.
- **Elevation & Shadows:** shadow-sm / md, z-index layers.
- **Motion:** duration, easing, reduced-motion support.
- **Breakpoints / Layout:** container, grid/gutter, content width.
- **Density:** compact, comfortable (nếu nghiệp vụ cần).

Đề xuất cấu trúc hai lớp:

1. **Primitive tokens:** Giá trị thô như palette, spacing scale.
2. **Semantic tokens:** Ý nghĩa của giá trị như `surface`, `text-primary`, `status-error`, `action-primary`.

Component chỉ nên phụ thuộc semantic tokens; mỗi theme ánh xạ semantic tokens sang primitive values.

**Triển khai:** CSS custom properties + Tailwind CSS v4; có thể dùng tweakcn để khởi tạo/chỉnh theme trực quan. Style Dictionary chỉ cần khi quy mô đa nền tảng hoặc nhiều định dạng token tăng lên.

### 3.4. UI Components — Bộ thành phần chuẩn

**Vấn đề giải quyết:** Tránh dựng lại Button, Input, Modal, Table và trạng thái của chúng ở từng dự án/màn hình.

**Danh sách ưu tiên:** Button, IconButton, Input, Textarea, Select, Checkbox, Radio, Switch, Tabs, Badge, Tooltip, Dialog, Alert, Toast, Card, Table/DataTable, Pagination, Skeleton, EmptyState.

Mỗi component cần có:

- Vai trò và trường hợp sử dụng.
- API/props, variants, sizes.
- States: default, hover, focus, active, disabled, loading, error khi phù hợp.
- Accessibility contract: semantic HTML, keyboard, ARIA, focus behavior.
- Token dependencies.
- Ví dụ và anti-patterns.
- Test/story.

**Triển khai gợi ý:** React + shadcn/ui (có thể tùy biến source), Tailwind CSS; tránh đưa `next/link`, `next/image`, server APIs vào component dùng chung nếu muốn tương thích React thuần.

### 3.5. UI Patterns & Layouts — Mẫu trải nghiệm theo nghiệp vụ

**Vấn đề giải quyết:** Có component tốt nhưng mỗi trang lại sắp xếp và vận hành khác nhau.

- **Global layouts:** AppShell, Navbar, Sidebar, Header, PageContainer, responsive navigation.
- **Page patterns:** Dashboard Overview, List/Detail, CRUD, Settings, Profile, Wizard, Search + Filter + Sort.
- **Data patterns:** KPI cards, charts, tables, filters, empty states, error boundaries.
- **Workflow patterns:** Create/Edit, approval, bulk actions, destructive confirmation, onboarding.
- **Domain patterns:** Sales pipeline, order timeline, inventory status, booking calendar, course progress.

Mỗi pattern nên mô tả: *khi nào dùng*, *thành phần tạo nên*, *hành vi*, *responsive*, *states*, *accessibility*, *ví dụ và anti-patterns*.

### 3.6. Validation — Cơ chế xác minh chất lượng

**Vấn đề giải quyết:** Guidelines chỉ có giá trị khi việc triển khai được đánh giá và sửa sai.

| Nhóm kiểm tra | Câu hỏi | Công cụ / cách làm |
|---|---|---|
| **Design consistency** | Có dùng đúng tokens/components/patterns? | Review + static checks |
| **Component quality** | Variants, states, API có đúng? | Storybook + unit tests |
| **Accessibility** | Keyboard, focus, labels, contrast có đạt mục tiêu? | axe/Lighthouse + manual checks |
| **Responsive** | Có lỗi tràn, chồng, mất chức năng? | Viewport matrix + manual QA |
| **Visual regression** | Thay đổi có làm lệch giao diện? | Screenshot/visual regression |
| **Functional UX** | Loading, empty, error, retry, undo có đúng? | Interaction/E2E tests |
| **Content quality** | Labels, microcopy, i18n có nhất quán? | Review checklist |
| **Agent compliance** | Agent có tuân thủ quy tắc và nêu ngoại lệ? | Checklist PR / review |

**Gợi ý chất lượng:** Đặt WCAG 2.2 AA làm mục tiêu accessibility, nhưng không mặc định một tool tự động có thể chứng minh đầy đủ tuân thủ WCAG. Kết hợp tự động và kiểm tra thủ công.

---

## 4. Công cụ/repo đã thảo luận và vai trò

| Repo / Công cụ | Vai trò trong hệ thống | Ghi chú |
|---|---|---|
| [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | Tham khảo `DESIGN.md` và ngôn ngữ thiết kế của các sản phẩm | Nguồn tham khảo; không thay thế implementation |
| [Impeccable](https://github.com/pbakaus/impeccable) | Hỗ trợ AI agent xây dựng context, phân tích, critique, audit, polish, extract UI | Công cụ design intelligence / reviewer, không phải component library hoàn chỉnh |
| [tweakcn](https://github.com/jnsahaj/tweakcn) | Thiết kế theme shadcn/ui trực quan | Tốt cho màu, type, radius và theme exploration |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Component foundation, chỉnh được code | Phù hợp React và Next.js |
| [Tailwind CSS](https://tailwindcss.com/) | Utility classes và token integration | Ưu tiên semantic CSS variables |
| [Storybook](https://github.com/storybookjs/storybook) | Component docs, variants, interaction tests | Validation + phát triển độc lập |
| [Style Dictionary](https://github.com/style-dictionary/style-dictionary) | Build/distribute tokens đa nền tảng | Chỉ cần khi hệ thống lớn lên |
| [UI UX Pro Max Skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Gợi ý UI/UX và hỗ trợ agent | Bổ trợ; cần review theo context riêng |

**Impeccable nên đặt ở đâu?**

- **Khởi tạo:** Làm rõ context và định hướng thiết kế.
- **Tài liệu hóa:** Ghi lại UI và các quy ước đang có vào `DESIGN.md` (khi project đã có giao diện).
- **Chuẩn hóa:** Phát hiện tokens/components/patterns lặp lại để cân nhắc trích xuất.
- **Đánh giá:** Critique/audit/polish thiết kế và implementation.
- **Không thay thế:** Product decisions, governance, shared package, Storybook, kiểm thử và review của con người.

> Các command, cách cài đặt và khả năng tích hợp của Impeccable có thể thay đổi theo phiên bản. Kiểm tra README chính thức trước khi đưa vào automation.

---

## 5. Các loại Artifact Templates theo nghiệp vụ

Nên phân loại theo **Business Domain** và **Visual Style** độc lập:

| Business template | Người dùng & công việc chính | UI Patterns ưu tiên | Style gợi ý |
|---|---|---|---|
| **Analytics Dashboard** | Analyst/Manager theo dõi KPI và xu hướng | Filters, charts, KPI, tables | Data-dense / Minimal |
| **CRM / Sales Pipeline** | Sales theo dõi lead, deal, follow-up | Kanban, list/detail, activity timeline | Enterprise / Productive |
| **E-commerce / Order Management** | Operator xử lý đơn, kho, fulfillment | Order table, status, timeline, bulk actions | Operational / Dense |
| **SaaS Admin / Back Office** | Admin quản lý users, roles, settings | CRUD, permissions, audit log | Enterprise / Neutral |
| **Booking / Scheduling** | Staff điều phối lịch hẹn | Calendar, availability, multi-step form | Friendly / Clear |
| **Learning / Education** | Learner/Instructor theo dõi tiến độ | Course navigation, progress, assessments | Friendly / Content-first |

**Visual style variants** có thể tái sử dụng giữa nghiệp vụ:

- `minimal-saas` — tối giản, thoáng, tập trung vào hierarchy.
- `enterprise-dense` — ưu tiên năng suất, mật độ dữ liệu cao.
- `editorial-content` — typography rõ, content-first.
- `friendly-consumer` — thân thiện, khoảng trắng rộng, hỗ trợ onboarding.

**Mô hình cấu hình:** `business-template + visual-theme + customization` → Artifact đầu ra.

---

## 6. Kiến trúc repository đề xuất

```text
claude-artifact-templates/
├── README.md
├── AGENTS.md                   # Quy tắc chung cho AI coding agents
├── CLAUDE.md                   # Entry point dành cho Claude Code (nếu cần)
├── docs/
│   ├── architecture.md
│   ├── contribution-guidelines.md
│   └── validation-policy.md
├── packages/
│   ├── tokens/                 # Primitive + semantic tokens
│   ├── ui/                     # Shared React UI components
│   ├── patterns/               # Generic UI patterns/layouts
│   └── artifact-export/        # Adapter/build để xuất Claude Artifact
├── themes/
│   ├── minimal-saas/
│   ├── enterprise-dense/
│   ├── editorial-content/
│   └── friendly-consumer/
├── templates/
│   ├── analytics-dashboard/
│   │   ├── PRODUCT.md
│   │   ├── DESIGN.md
│   │   ├── AGENTS.md
│   │   ├── guidelines/
│   │   │   ├── principles.md
│   │   │   ├── visual.md
│   │   │   ├── interaction.md
│   │   │   ├── ux.md
│   │   │   ├── content.md
│   │   │   ├── accessibility.md
│   │   │   ├── responsive.md
│   │   │   └── governance.md
│   │   ├── theme.config.json
│   │   ├── components.config.json
│   │   ├── patterns/
│   │   ├── examples/
│   │   └── validation/
│   ├── crm-sales/
│   └── ecommerce-operations/
├── apps/
│   ├── showcase/               # Catalog, preview, theme switcher
│   └── sandbox/                # Thử nghiệm template trước khi export
└── .storybook/
```

### Phân cấp nguồn sự thật

- `packages/`: Code và tokens **dùng chung**, hạn chế sao chép.
- `themes/`: Cấu hình phong cách, ánh xạ semantic tokens.
- `templates/<domain>/`: Product context, guidelines, domain patterns và các ngoại lệ có lý do.
- `apps/showcase/`: Nơi người dùng duyệt template; không nên là nguồn duy nhất chứa logic thiết kế.
- `packages/artifact-export/`: Adapter cho ràng buộc riêng của Claude Artifacts.

**Nguyên tắc kế thừa:** `Global Core` → `Visual Theme` → `Domain Template` → `Project Overrides`, trong đó override phải có giới hạn để không phá semantic contract/accessibility.

### Manifest mẫu (minh họa)

```json
{
  "id": "crm-sales-enterprise",
  "domain": "crm-sales",
  "theme": "enterprise-dense",
  "productContext": "./PRODUCT.md",
  "designGuidelines": "./DESIGN.md",
  "sharedComponents": "@system/ui",
  "patterns": ["pipeline-board", "customer-detail", "activity-feed"],
  "validationProfile": "enterprise-web",
  "target": "claude-artifact"
}
```

Manifest trên là **định dạng đề xuất của dự án**, không phải một schema chính thức của Claude Artifacts.

---

## 7. Quy trình tạo mới một Artifact Template

### Trường hợp A — Thiết kế template từ đầu

1. **Chọn business domain:** Xác định personas, JTBD, workflows, data entities; viết `PRODUCT.md`.
2. **Định nghĩa design direction:** Chọn principles, visual density, style, constraints; viết `DESIGN.md` và guidelines chi tiết.
3. **Chọn/thiết lập tokens:** Dùng theme có sẵn hoặc tạo mới; xem trước light/dark, contrast, typography.
4. **Chọn components:** Tái sử dụng từ `packages/ui`; chỉ bổ sung khi thiếu.
5. **Lắp patterns/layouts:** Tạo các page archetypes phù hợp nghiệp vụ; quy định states và responsive.
6. **Xây dựng examples:** Ít nhất một màn hình chính và các trạng thái loading/empty/error.
7. **Validation:** Storybook, a11y, responsive, visual checks; có thể dùng Impeccable để critique/audit.
8. **Đóng gói Artifact:** Kiểm tra dependency, compile/bundle, tài nguyên và các API mà môi trường đích hỗ trợ.
9. **Xuất bản template:** Gắn version, changelog và ví dụ sử dụng.

### Trường hợp B — Trích xuất từ UI đã có

1. Chọn project React/Next.js làm tham chiếu.
2. Khảo sát màu, typography, spacing, layouts, components, interaction states.
3. Dùng Impeccable hỗ trợ tài liệu hóa và đề xuất `extract`.
4. Xây dựng lại primitive + semantic tokens, hợp nhất components/patterns lặp.
5. Phân biệt **quy tắc chủ ý** với **sự bất nhất/tồn đọng**; không sao chép tất cả UI cũ một cách máy móc.
6. Tạo `PRODUCT.md`, `DESIGN.md`, examples và validation suite trước khi đưa vào catalog.

---

## 8. Quy tắc dành cho AI coding agents

Trong `AGENTS.md` và/hoặc `CLAUDE.md`, nên chỉ rõ:

```md
# Frontend Design System Contract

Before implementation:
1. Read PRODUCT.md and DESIGN.md.
2. Load applicable guidelines, tokens and patterns.
3. Inspect existing shared components before creating new ones.

During implementation:
- Use semantic tokens; avoid arbitrary hardcoded colors.
- Reuse shared components and established domain patterns.
- Preserve loading, empty, error and responsive states.
- Follow accessibility requirements.
- Explain deviations or proposed new design primitives.

Before completion:
- Check consistency with current theme and DESIGN.md.
- Test keyboard navigation and focus states.
- Review responsive breakpoints and overflow.
- Validate states and inspect visual diffs.
- Report files changed, checks run and exceptions.
```

**Lưu ý:** Hướng dẫn bằng Markdown tạo context cho agent nhưng không tự đảm bảo tuân thủ. Cần đồng thời enforce bằng code review, lint/tests, component contracts và validation checklist.

---

## 9. Definition of Done cho một template

Một template được xem là đủ điều kiện phát hành khi:

- [ ] Có `PRODUCT.md` với users, JTBD, workflows, data entities và constraints.
- [ ] Có `DESIGN.md` với principles, visual direction, rules và anti-patterns.
- [ ] Có tokens có cấu trúc; dùng semantic variables thay vì hardcode tùy tiện.
- [ ] Có tập component/patterns cần thiết, được ghi rõ states và responsive behavior.
- [ ] Có ít nhất một screen example hoàn chỉnh với dữ liệu minh họa hợp lý.
- [ ] Có loading, empty, error, success states cho các flow tương ứng.
- [ ] Có accessibility checklist và kiểm tra bàn phím/focus.
- [ ] Có kiểm tra mobile và desktop, tràn nội dung và theme contrast.
- [ ] Có tài liệu agent và đường dẫn đến nguồn tài liệu authoritative.
- [ ] Có phương án build/export đã được thử nghiệm trên Claude Artifacts mục tiêu.
- [ ] Có version/changelog và hướng dẫn tùy biến mà không phá Design System.

---

## 10. Roadmap triển khai đề xuất

### Phase 1 — MVP: Một template có thể dùng thực tế

- Chọn `analytics-dashboard` **hoặc** `saas-admin` làm domain đầu tiên.
- Chọn một theme `minimal-saas` hoặc `enterprise-dense`.
- Viết Product Context + Design Guidelines + tokens.
- Dùng shadcn/ui xây dựng 10–15 shared components cơ bản.
- Hoàn thiện 2–3 page patterns; tích hợp Storybook và validation tối thiểu.
- Thử đóng gói thành Claude Artifact chạy được trước khi đầu tư nhiều templates.

### Phase 2 — Reuse và nhân rộng

- Tách shared packages cho tokens, components và patterns.
- Thêm 2–3 nghiệp vụ khác và một theme mới.
- Thêm manifest, showcase/catalog, template selector.
- Dùng Impeccable để hỗ trợ critique/audit/extract trong quá trình phát triển.

### Phase 3 — Automation và Governance

- Tạo pipeline sinh template từ cấu hình domain + theme.
- Thêm visual regression và automated checks.
- Thiết lập quy trình duyệt token/component/pattern mới.
- Quản lý version, compatibility và migration giữa các templates.

---

## 11. Những quyết định còn mở

1. **Định nghĩa đầu ra:** Mỗi template là một Claude Artifact đơn lẻ, bộ mã nguồn React export thành Artifact, hay cả hai?
2. **Ràng buộc môi trường Artifact:** Cần xác thực các dependency, asset, storage và cơ chế build được hỗ trợ trước khi chốt export adapter.
3. **Mức độ tùy biến:** Người dùng chọn style ở cấp theme hay chỉnh từng token/component?
4. **Reuse strategy:** Một package dùng chung hay copy code vào từng artifact tại thời điểm export?
5. **Catalog/preview:** Chỉ cần repository template hay cần ứng dụng xem trước và tạo artifact?
6. **Bộ nghiệp vụ MVP:** Ưu tiên loại nào có tần suất tái sử dụng cao nhất?
7. **Chất lượng bắt buộc:** Mức coverage của tests, a11y, responsive và visual regression?

---

## 12. Kết luận

**Định hướng cuối cùng:** Xây dựng một **Business-oriented Claude Artifact Template Library**. Mỗi template không chỉ là một màn hình mẫu hay theme, mà là một **bộ thiết kế và triển khai đầy đủ**:

`Product Context → Design Guidelines → Design Tokens → UI Components → UI Patterns & Layouts → Validation`

Các thành phần **core** được chia sẻ, các thành phần **domain-specific** mô tả nghiệp vụ, các **theme** quyết định phong cách, còn **Impeccable + Storybook + tests** hỗ trợ đánh giá để bảo đảm đầu ra thống nhất.

**Khuyến nghị thực thi:** Bắt đầu từ một template hoàn chỉnh và chứng minh được khả năng export thành Claude Artifact trước; sau đó mới tối ưu thư viện dùng chung và nhân rộng số nghiệp vụ/theme.

## Tài nguyên tham khảo

- Impeccable: https://github.com/pbakaus/impeccable
- awesome-design-md: https://github.com/VoltAgent/awesome-design-md
- shadcn/ui: https://github.com/shadcn-ui/ui
- tweakcn: https://github.com/jnsahaj/tweakcn
- Storybook: https://github.com/storybookjs/storybook
- Style Dictionary: https://github.com/style-dictionary/style-dictionary
- UI UX Pro Max: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Atlassian Design System: https://atlassian.design/
- IBM Carbon: https://carbondesignsystem.com/
