import { ExternalLink, Scale } from 'lucide-react';
import { isSafeHttpsUrl, type ContentAttribution } from '../utils/contentLicensing';

interface AttributionFooterProps {
  attributions: ContentAttribution[];
  className?: string;
}

const ROLE_LABELS: Record<ContentAttribution['role'], string> = {
  taxonomy: 'Taxonomy',
  facts: 'Facts',
  image: 'Photo',
};

export function AttributionFooter({ attributions, className = '' }: AttributionFooterProps) {
  if (!attributions || attributions.length === 0) return null;

  return (
    <footer
      data-testid="wild-attribution-footer"
      aria-label="Sources and open licenses"
      className={`border-t border-[#E6DFC8] bg-[#FAF7EE]/80 px-5 py-3.5 text-xs text-[#4B6359] space-y-2 ${className}`}
    >
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#526B60]">
        <Scale className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
        <span>Sources &amp; Open Licenses</span>
      </div>

      <ul className="space-y-1.5">
        {attributions.map((item, idx) => {
          const safeSourceUrl = isSafeHttpsUrl(item.sourceUrl) ? item.sourceUrl : null;
          const safeLicenseUrl = isSafeHttpsUrl(item.licenseUrl) ? item.licenseUrl : null;

          return (
            <li
              key={`${item.role}-${item.sourceName}-${idx}`}
              className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 leading-relaxed"
            >
              <span className="font-semibold text-[#172B24]">{ROLE_LABELS[item.role]}:</span>
              <span>{item.sourceName}</span>

              {item.creator && item.creator !== item.sourceName && (
                <>
                  <span aria-hidden="true" className="text-[#B8C4BE]">
                    ·
                  </span>
                  <span>By {item.creator}</span>
                </>
              )}

              <span aria-hidden="true" className="text-[#B8C4BE]">
                ·
              </span>

              {safeLicenseUrl ? (
                <a
                  href={safeLicenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-medium text-[#15803D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded"
                >
                  <span>{item.licenseCode}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <span className="font-medium text-[#172B24]">{item.licenseCode}</span>
              )}

              {safeSourceUrl && (
                <>
                  <span aria-hidden="true" className="text-[#B8C4BE]">
                    ·
                  </span>
                  <a
                    href={safeSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[#3B5248] hover:text-[#15803D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded"
                  >
                    <span>Source</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
