import React from 'react';
import { IllustrationEmptyState } from './Illustrations';

export default function EmptyState({
  title = 'No items found',
  description = 'There are no records to display at this moment.',
  actionLabel,
  onAction,
  illustration,
}) {
  return (
    <div className="agency-card text-center py-8 px-4 flex flex-col items-center justify-center my-3">
      <div className="mb-3">
        {illustration || <IllustrationEmptyState size={90} />}
      </div>
      <h3 className="text-sm font-body font-semibold text-gray-900 mb-1">
        {title}
      </h3>
      <p className="text-xs text-gray-500 max-w-xs leading-relaxed mb-4">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="btn-agency-primary text-xs py-2 px-4 w-auto inline-flex"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
