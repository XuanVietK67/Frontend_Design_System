import { useState } from 'react';
import { formatVnd } from '@core/lib/format';
import { ImageCard, ImageCardSkeleton } from './image-card';

export const title = 'Thẻ ảnh';

const LONG_CARD_TITLE = 'Nhà vườn có bếp riêng và sân rộng cho cả gia đình ở Hội An';

const CARDS = [
  {
    id: 'tuyen-lam',
    href: '#cho-o-tuyen-lam',
    title: 'Nhà gỗ ven hồ Tuyền Lâm',
    tone: 3 as const,
    meta: 'Đà Lạt · 2 phòng ngủ',
    price: 1850000,
    rating: { value: 4.92, count: 146 },
    badge: 'Được khách yêu thích',
  },
  {
    id: 'my-khe',
    href: '#cho-o-my-khe',
    title: 'Căn hộ nhìn ra biển Mỹ Khê',
    tone: 4 as const,
    meta: 'Đà Nẵng · Ban công hướng biển',
    price: 1420000,
    rating: { value: 4.86, count: 128 },
  },
  {
    id: 'ruong-bac-thang',
    href: '#cho-o-sa-pa',
    title: 'Homestay giữa ruộng bậc thang',
    tone: 2 as const,
    meta: 'Sa Pa · Ăn sáng miễn phí',
    price: 980000,
    rating: { value: 4.78, count: 64 },
  },
  {
    id: 'hoi-an',
    href: '#cho-o-hoi-an',
    title: LONG_CARD_TITLE,
    tone: 1 as const,
    meta: 'Hội An · Tối đa 6 khách',
    price: 2350000,
    rating: { value: 4.95, count: 89 },
  },
] as const;

export default function ImageCardDemo() {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    'my-khe': true,
  });

  const toggleFavorite = (id: string, pressed: boolean) => {
    setFavorites((prev) => ({ ...prev, [id]: pressed }));
  };

  return (
    <div className="space-y-10">
      <section aria-labelledby="image-card-list" className="space-y-4">
        <h2 id="image-card-list" className="text-lg font-semibold text-text">
          Danh sách chỗ ở
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((card) => (
            <ImageCard
              key={card.id}
              href={card.href}
              title={card.title}
              tone={card.tone}
              meta={card.meta}
              badge={'badge' in card ? card.badge : undefined}
              price={
                <>
                  <span className="tabular-nums">{formatVnd(card.price)}</span>{' '}
                  <span className="font-normal text-text-muted">/ đêm</span>
                </>
              }
              rating={card.rating}
              favorite={{
                pressed: Boolean(favorites[card.id]),
                onPressedChange: (next) => toggleFavorite(card.id, next),
              }}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="image-card-loading" className="space-y-4">
        <h2 id="image-card-loading" className="text-lg font-semibold text-text">
          Đang tải
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <ImageCardSkeleton />
          <ImageCardSkeleton />
          <ImageCardSkeleton />
        </div>
      </section>
    </div>
  );
}
