import { useState } from 'react';
import { messages } from '@core/i18n/locale';
import { Rating } from './rating';
import { RatingInput } from './rating-input';

export const title = 'Đánh giá';

export default function RatingDemo() {
  const [score, setScore] = useState(4);

  return (
    <div className="space-y-8">
      <section aria-labelledby="rating-display" className="space-y-3">
        <h2 id="rating-display" className="text-lg font-semibold text-text">
          Hiển thị điểm đánh giá
        </h2>
        <div className="flex flex-wrap items-center gap-6">
          <Rating value={4.86} count={128} />
          <Rating value={4.92} count={42} size="sm" />
          <Rating value={5} />
        </div>
      </section>

      <section aria-labelledby="rating-input" className="space-y-3">
        <h2 id="rating-input" className="text-lg font-semibold text-text">
          Chọn mức đánh giá
        </h2>
        <div className="space-y-2">
          <RatingInput
            label="Bạn thấy chuyến đi thế nào?"
            value={score}
            onValueChange={setScore}
          />
          <p className="text-sm text-text-muted">Đang chọn: {messages.rating.star(score)}</p>
        </div>
      </section>
    </div>
  );
}
