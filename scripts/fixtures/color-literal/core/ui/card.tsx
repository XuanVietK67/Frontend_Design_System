export function Card() {
  return (
    <div className="bg-surface text-text">
      <span style={{ color: '#ff0000' }}>hex</span>
      <span style={{ color: 'rgb(0, 0, 0)' }}>rgb</span>
      <span style={{ color: 'hsl(10 20% 30%)' }}>hsl</span>
      <span style={{ color: 'oklch(0.5 0.1 200)' }}>oklch</span>
      <i className="bg-blue-500">a</i>
      <i className="text-white">b</i>
      <i className="bg-white/50">c</i>
    </div>
  );
}
