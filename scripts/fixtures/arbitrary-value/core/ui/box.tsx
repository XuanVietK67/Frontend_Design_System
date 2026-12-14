export function Box() {
  return (
    <div className="bg-surface p-[13px]">
      <i className="bg-[#123456]">a</i>
      <i className="w-[calc(100%-1rem)]">b</i>
      <i className="p-2 data-[state=open]:p-4">c</i>
    </div>
  );
}
