import type { BookSpreadItem } from '../../data/studioCultureData';

interface LeftContentPageProps {
  spread: BookSpreadItem;
  totalLabel: string;
}

export function LeftContentPage({ spread, totalLabel }: LeftContentPageProps) {
  return (
    <div className="sc-page sc-page--left">
      <div className="sc-page-top">
        <span className="sc-page-category">{spread.category}</span>
        <span className="sc-page-folio">{spread.number}</span>
      </div>

      <div className="sc-page-center">
        <span className="sc-page-rule" aria-hidden="true" />
        <h3 className="sc-page-heading">{spread.heading}</h3>
        <p className="sc-page-description">{spread.description}</p>
        <p className="sc-page-supporting">{spread.supporting}</p>
      </div>

      <div className="sc-page-footer">
        <span>Zuntra · 2026 Chronicle</span>
        <span>
          Spread {spread.number} of {totalLabel}
        </span>
      </div>

      {/* Subtle inner spine gutter shadow grounding the left page into the center binding */}
      <span className="sc-gutter-shadow sc-gutter-shadow--right" aria-hidden="true" />
    </div>
  );
}

export default LeftContentPage;
