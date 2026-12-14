// Fixture ok: các dạng KHÔNG được bắt.
export function Button() {
  return (
    <div className="bg-surface text-text">
      <a href="#add">Thêm</a>
      <span>&#123;ví dụ&#125;</span>
      <i className="data-[state=open]:bg-surface" />
      <i className="[&>svg]:size-4" />
      <i className="[&_svg:not([class*='size-'])]:size-4" />
      <i className="group-data-[state=open]/item:bg-surface-hover" />
      <i className="max-h-(--ds-x)" />
      <i className="w-(--radix-popover-trigger-width)" />
      <i className="aria-[invalid=true]:border-border-strong" />
      <i className="has-[>svg]:p-2" />
    </div>
  );
}
