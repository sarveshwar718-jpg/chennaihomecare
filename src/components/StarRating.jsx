import React from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, onChange, size = 26, readOnly = false }) {
  return (
    <div className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => onChange && onChange(star)}
          className={`p-1 transition-transform ${readOnly ? 'cursor-default' : 'active:scale-95'}`}
        >
          <Star
            size={size}
            strokeWidth={1.5}
            className={
              star <= rating
                ? 'fill-chc-yellow text-chc-yellow'
                : 'fill-none text-gray-300'
            }
          />
        </button>
      ))}
    </div>
  );
}
