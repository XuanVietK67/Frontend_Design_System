import { useState } from 'react';
import { formatVnd } from '@core/lib/format';
import { ImageCard } from '@core/ui/image-card/image-card';
import { ImagePlaceholder } from '@core/ui/image-card/image-placeholder';
import { Carousel, CarouselItem } from './carousel';

export const title = 'Trình chiếu';

const GALLERY_SLIDES = [
  { id: 'living', alt: 'Phòng khách', tone: 1 as const },
  { id: 'bedroom', alt: 'Phòng ngủ', tone: 2 as const },
  { id: 'kitchen', alt: 'Bếp', tone: 3 as const },
  { id: 'garden', alt: 'Sân vườn', tone: 4 as const },
  { id: 'pool', alt: 'Hồ bơi', tone: 5 as const },
] as const;

const NEARBY_PLACES = [
  {
    id: 'da-lat',
    href: '#goi-y-da-lat',
    title: 'Nhà gỗ giữa rừng thông Đà Lạt',
    meta: 'Đà Lạt · 2 phòng ngủ',
    price: 1750000,
    rating: { value: 4.91, count: 112 },
    tone: 1 as const,
    badge: 'Được khách yêu thích',
  },
  {
    id: 'nha-trang',
    href: '#goi-y-nha-trang',
    title: 'Căn hộ ban công hướng vịnh',
    meta: 'Nha Trang · Cách biển 200 m',
    price: 1380000,
    rating: { value: 4.84, count: 95 },
    tone: 2 as const,
  },
  {
    id: 'phu-quoc',
    href: '#goi-y-phu-quoc',
    title: 'Biệt thự vườn gần bãi Trường',
    meta: 'Phú Quốc · Hồ bơi riêng',
    price: 2650000,
    rating: { value: 4.94, count: 78 },
    tone: 3 as const,
  },
  {
    id: 'hue',
    href: '#goi-y-hue',
    title: 'Nhà vườn yên tĩnh ven sông Hương',
    meta: 'Huế · Ăn sáng miễn phí',
    price: 1120000,
    rating: { value: 4.88, count: 64 },
    tone: 4 as const,
  },
  {
    id: 'ninh-binh',
    href: '#goi-y-ninh-binh',
    title: 'Bungalow nhìn ra đầm sen Tam Cốc',
    meta: 'Ninh Bình · Xe đạp miễn phí',
    price: 1290000,
    rating: { value: 4.89, count: 103 },
    tone: 5 as const,
  },
  {
    id: 'vung-tau',
    href: '#goi-y-vung-tau',
    title: 'Studio sáng nắng gần Bãi Sau',
    meta: 'Vũng Tàu · Tự nhận phòng',
    price: 940000,
    rating: { value: 4.76, count: 51 },
    tone: 6 as const,
  },
] as const;

export default function CarouselDemo() {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    'da-lat': true,
  });

  const toggleFavorite = (id: string, pressed: boolean) => {
    setFavorites((prev) => ({ ...prev, [id]: pressed }));
  };

  return (
    <div className="space-y-10">
      <section aria-labelledby="carousel-gallery" className="max-w-2xl space-y-3">
        <h2 id="carousel-gallery" className="text-lg font-semibold text-text">
          Ảnh chỗ ở
        </h2>
        <Carousel label="Ảnh chỗ ở">
          {GALLERY_SLIDES.map((slide) => (
            <CarouselItem key={slide.id}>
              <ImagePlaceholder
                tone={slide.tone}
                ratio="wide"
                alt={slide.alt}
                className="rounded-xl"
              />
            </CarouselItem>
          ))}
        </Carousel>
      </section>

      <section aria-labelledby="carousel-cards" className="space-y-3">
        <h2 id="carousel-cards" className="text-lg font-semibold text-text">
          Gợi ý gần bạn
        </h2>
        <Carousel label="Gợi ý gần bạn" trackClassName="gap-4 p-1">
          {NEARBY_PLACES.map((place) => (
            <CarouselItem key={place.id} className="basis-4/5 lg:basis-1/3">
              <ImageCard
                href={place.href}
                title={place.title}
                tone={place.tone}
                meta={place.meta}
                badge={'badge' in place ? place.badge : undefined}
                price={
                  <>
                    <span className="tabular-nums">{formatVnd(place.price)}</span>{' '}
                    <span className="font-normal text-text-muted">/ đêm</span>
                  </>
                }
                rating={place.rating}
                favorite={{
                  pressed: Boolean(favorites[place.id]),
                  onPressedChange: (next) => toggleFavorite(place.id, next),
                }}
              />
            </CarouselItem>
          ))}
        </Carousel>
      </section>
    </div>
  );
}
