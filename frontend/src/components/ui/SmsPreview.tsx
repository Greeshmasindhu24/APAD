import { Link } from "react-router-dom";

const URL_SPLIT = /(https?:\/\/[^\s]+)/g;
const URL_MATCH = /^https?:\/\/[^\s]+$/;

function extractUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s]+/);
  if (!match) return null;
  return match[0].replace(/[.,!?]+$/, "");
}

/** Rewrite backend FRONTEND_BASE_URL links to the dev server origin (e.g. 5174). */
export function rewriteToCurrentOrigin(url: string): string {
  try {
    const parsed = new URL(url);
    return `${window.location.origin}${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

export function resolveOfferLink(options: {
  adPreviewUrl?: string | null;
  smsPreview?: string | null;
  token?: string | null;
}): string | null {
  const { adPreviewUrl, smsPreview, token } = options;
  if (adPreviewUrl) return rewriteToCurrentOrigin(adPreviewUrl);
  if (smsPreview) {
    const extracted = extractUrl(smsPreview);
    if (extracted) return rewriteToCurrentOrigin(extracted);
  }
  if (token) {
    return `${window.location.origin}/ad-preview/${encodeURIComponent(token)}?from=login`;
  }
  return null;
}

function toRouterPath(fullUrl: string): string {
  return fullUrl.replace(window.location.origin, "") || "/";
}

interface SmsPreviewProps {
  text: string;
  title?: string;
  className?: string;
  adPreviewUrl?: string | null;
  token?: string | null;
}

/** POC panel: render SMS body with clickable links and an explicit offer button. */
export default function SmsPreview({
  text,
  title = "Development — SMS preview",
  className = "rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700",
  adPreviewUrl,
  token,
}: SmsPreviewProps) {
  const parts = text.split(URL_SPLIT);
  const offerLink = resolveOfferLink({
    adPreviewUrl,
    smsPreview: text,
    token,
  });

  return (
    <div className={className}>
      <p className="font-medium text-slate-800">{title}</p>
      <p className="mt-2 break-all font-mono">
        {parts.map((part, i) =>
          URL_MATCH.test(part) ? (
            <a
              key={i}
              href={rewriteToCurrentOrigin(part)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-apad-600 underline hover:text-apad-700"
            >
              {rewriteToCurrentOrigin(part)}
            </a>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </p>
      {offerLink && (
        <div className="mt-3 border-t border-slate-200 pt-3">
          <p className="text-slate-600">
            No real SMS in mock mode — open your offer link here:
          </p>
          <Link
            to={toRouterPath(offerLink)}
            className="mt-2 inline-flex items-center rounded-lg bg-apad-600 px-3 py-2 text-sm font-medium text-white hover:bg-apad-700"
          >
            Open offer link
          </Link>
        </div>
      )}
    </div>
  );
}
