import type { BookSpreadItem } from '../../data/studioCultureData';

interface RightImagePageProps {
  spread: BookSpreadItem;
  eager?: boolean;
}

export function RightImagePage({ spread, eager = false }: RightImagePageProps) {
  return (
    <div className="sc-page sc-page--right">
      <div className="sc-photo-frame">
        <img
          src={spread.image}
          alt={spread.imageAlt}
          className="sc-photo-img"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
        />
        <span className="sc-photo-tint" aria-hidden="true" />
      </div>

      {/* Subtle inner spine gutter shadow grounding the photo page into the center binding */}
      <span className="sc-gutter-shadow sc-gutter-shadow--left" aria-hidden="true" />
    </div>
  );
}

export default RightImagePage;
