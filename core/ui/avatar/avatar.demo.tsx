import { useState } from 'react';
import { Button } from '@core/ui/button/button';
import { Avatar } from './avatar';

export const title = 'Ảnh đại diện';

const MEMBERS = [
  { name: 'Nguyễn Văn An', role: 'Quản lý khách hàng' },
  { name: 'Đặng Thu Hà', role: 'Chuyên viên vận hành' },
];

export default function AvatarDemo() {
  const [selected, setSelected] = useState(0);

  return (
    <div className="space-y-8">
      <section aria-labelledby="avatar-sizes" className="space-y-3">
        <h2 id="avatar-sizes" className="text-lg font-semibold text-text">
          Kích thước
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name="Nguyễn Văn An" size="sm" />
          <Avatar name="Nguyễn Văn An" size="md" />
          <Avatar name="Đặng Thu Hà" size="lg" />
        </div>
      </section>

      <section aria-labelledby="avatar-states" className="space-y-3">
        <h2 id="avatar-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>
        <div className="flex flex-wrap gap-3">
          {MEMBERS.map((member, index) => (
            <Button
              key={member.name}
              variant={selected === index ? 'secondary' : 'outline'}
              onClick={() => setSelected(index)}
              className="gap-2.5"
            >
              <Avatar name={member.name} size="sm" aria-hidden="true" />
              <span>{member.name}</span>
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
}
