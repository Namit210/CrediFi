import { useId } from "react";

const MARK_SIZE_CLASSES = {
  sm: "h-7 w-auto",
  md: "h-8 w-auto",
  lg: "h-12 w-auto",
};

const LOCKUP_MARK_SIZE_CLASSES = {
  sm: "h-6 w-auto",
  md: "h-8 w-auto",
  lg: "h-10 w-auto",
};

const LOCKUP_TEXT_SIZE_CLASSES = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-2xl",
};

const FULL_SIZE_CLASSES = {
  sm: "h-12 w-auto",
  md: "h-16 w-auto",
  lg: "h-20 w-auto",
};

function sanitizeSvgId(rawId) {
  return rawId.replace(/[^a-zA-Z0-9_-]/g, "");
}

function LogoDefs({ uid, tone }) {
  const isDark = tone === "dark";

  return (
    <defs>
      <linearGradient id={`${uid}-navy`} x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor={isDark ? "#F8FAFC" : "#042256"} />
        <stop offset="55%" stopColor={isDark ? "#E2E8F0" : "#021944"} />
        <stop offset="100%" stopColor={isDark ? "#CBD5E1" : "#0C3B7E"} />
      </linearGradient>
      <linearGradient id={`${uid}-bar-front`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={isDark ? "#F1F5F9" : "#052459"} />
        <stop offset="100%" stopColor={isDark ? "#CBD5E1" : "#02173D"} />
      </linearGradient>
      <linearGradient id={`${uid}-bar-side`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={isDark ? "#93C5FD" : "#1955AA"} />
        <stop offset="100%" stopColor={isDark ? "#60A5FA" : "#0C3573"} />
      </linearGradient>
      <linearGradient id={`${uid}-gold`} x1="0%" y1="80%" x2="100%" y2="10%">
        <stop offset="0%" stopColor="#D29B40" />
        <stop offset="20%" stopColor="#F7D07B" />
        <stop offset="52%" stopColor="#F1BE61" />
        <stop offset="82%" stopColor="#D9A348" />
        <stop offset="100%" stopColor="#F5CA74" />
      </linearGradient>
      <linearGradient id={`${uid}-gold-text`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#F4CB78" />
        <stop offset="45%" stopColor="#E2B05B" />
        <stop offset="100%" stopColor="#AC742E" />
      </linearGradient>
      <mask id={`${uid}-swoosh-cut`}>
        <rect x="-20" y="-20" width="160" height="140" fill="white" />
        <path
          d="M 101.2,17.83 A 51.5,16.0 -24 1,1 8.56,60.59 L 11.02,57.4 A 47.4,12.6 -24 1,0 96.35,18.21 Z"
          fill="black"
          stroke="black"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </mask>
    </defs>
  );
}

function LogoMarkPaths({ uid }) {
  return (
    <>
      <path
        d="M 103.05,20.05 A 51.5,16.0 -24 1,1 8.95,61.95 A 51.5,16.0 -24 1,1 103.05,20.05 Z M 97.9,19.92 A 47.4,12.6 -24 1,0 11.3,58.48 A 47.4,12.6 -24 1,0 97.9,19.92 Z"
        fill={`url(#${uid}-gold)`}
        fillRule="evenodd"
      />
      <g mask={`url(#${uid}-swoosh-cut)`}>
        <path
          d="M 88,24.5 A 37,37 0 1,0 87.5,64.2 L 72.0,54.3 A 18.8,18.8 0 1,1 72.4,33.9 Z"
          fill={`url(#${uid}-navy)`}
        />
        <polygon
          points="41.4,46.0 45.1,43.6 45.1,57.8 41.4,58.9"
          fill={`url(#${uid}-bar-front)`}
        />
        <polygon
          points="45.1,43.6 47.0,44.9 47.0,57.3 45.1,57.8"
          fill={`url(#${uid}-bar-side)`}
        />
        <polygon
          points="49.0,39.4 53.7,36.2 53.7,54.8 49.0,56.3"
          fill={`url(#${uid}-bar-front)`}
        />
        <polygon
          points="53.7,36.2 55.9,37.8 55.9,54.1 53.7,54.8"
          fill={`url(#${uid}-bar-side)`}
        />
        <polygon
          points="57.9,32.2 63.2,28.5 63.2,50.5 57.9,52.8"
          fill={`url(#${uid}-bar-front)`}
        />
        <polygon
          points="63.2,28.5 65.8,30.5 65.8,49.4 63.2,50.5"
          fill={`url(#${uid}-bar-side)`}
        />
      </g>
      <path
        d="M 101.2,17.83 A 51.5,16.0 -24 1,1 8.56,60.59 L 11.02,57.4 A 47.4,12.6 -24 1,0 96.35,18.21 Z"
        fill={`url(#${uid}-gold)`}
      />
    </>
  );
}

/**
 * CrediFi vector brand logo derived from logo.png.
 * Supports "mark" (icon only), "lockup" (icon + CrediFi wordmark),
 * and "full" (complete horizontal lockup with taglines).
 */
export default function CrediFiLogo({
  variant = "lockup",
  tone = "light",
  size = "md",
  className = "",
  decorative = false,
}) {
  const uid = `cf-${sanitizeSvgId(useId())}`;
  const isDark = tone === "dark";

  if (variant === "mark") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 116 92"
        fill="none"
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : "CrediFi"}
        aria-hidden={decorative || undefined}
        className={className || MARK_SIZE_CLASSES[size] || MARK_SIZE_CLASSES.md}
      >
        <LogoDefs uid={uid} tone={tone} />
        <g transform="translate(2, 2)">
          <LogoMarkPaths uid={uid} />
        </g>
      </svg>
    );
  }

  if (variant === "full") {
    const primaryInk = isDark ? "#F8FAFC" : "#021B4A";
    const taglineInk = isDark ? "#E2E8F0" : "#041D50";
    const subTaglineInk = isDark ? "#CBD5E1" : "#16356D";
    const ruleColor = isDark ? "#64748B" : "#8595AE";
    const dividerColor = isDark ? "#475569" : "#99A5B8";

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 404 110"
        fill="none"
        role={decorative ? undefined : "img"}
        aria-label={
          decorative
            ? undefined
            : "CrediFi — Tokenize, Invest, Grow. Fractional RWA. Real Opportunities."
        }
        aria-hidden={decorative || undefined}
        className={className || FULL_SIZE_CLASSES[size] || FULL_SIZE_CLASSES.md}
      >
        <LogoDefs uid={uid} tone={tone} />
        <g transform="translate(2, 10)">
          <LogoMarkPaths uid={uid} />
        </g>

        <line
          x1="122"
          y1="20"
          x2="122"
          y2="88"
          stroke={dividerColor}
          strokeWidth="1.2"
        />

        <text
          x="138"
          y="59"
          fontFamily="var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif"
          fontSize="47"
          fontWeight="800"
          letterSpacing="-1.4"
        >
          <tspan fill={primaryInk}>Credi</tspan>
          <tspan fill={`url(#${uid}-gold-text)`}>Fi</tspan>
        </text>

        <g transform="translate(141, 79)">
          <text
            x="0"
            y="0"
            fontFamily="var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="10.2"
            fontWeight="600"
            letterSpacing="3.2"
            fill={taglineInk}
          >
            TOKENIZE
          </text>
          <circle cx="94" cy="-3.5" r="2.2" fill={`url(#${uid}-gold)`} />
          <text
            x="106"
            y="0"
            fontFamily="var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="10.2"
            fontWeight="600"
            letterSpacing="3.2"
            fill={taglineInk}
          >
            INVEST
          </text>
          <circle cx="177" cy="-3.5" r="2.2" fill={`url(#${uid}-gold)`} />
          <text
            x="189"
            y="0"
            fontFamily="var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="10.2"
            fontWeight="600"
            letterSpacing="3.2"
            fill={taglineInk}
          >
            GROW
          </text>
        </g>

        <g transform="translate(141, 97)">
          <line
            x1="0"
            y1="-3.5"
            x2="26"
            y2="-3.5"
            stroke={ruleColor}
            strokeWidth="0.9"
          />
          <text
            x="122"
            y="0"
            textAnchor="middle"
            fontFamily="var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="9.8"
            fontStyle="italic"
            fontWeight="500"
            letterSpacing="0.4"
            fill={subTaglineInk}
          >
            Fractional RWA. Real Opportunities.
          </text>
          <line
            x1="218"
            y1="-3.5"
            x2="244"
            y2="-3.5"
            stroke={ruleColor}
            strokeWidth="0.9"
          />
        </g>
      </svg>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 116 92"
        fill="none"
        aria-hidden="true"
        className={LOCKUP_MARK_SIZE_CLASSES[size] || LOCKUP_MARK_SIZE_CLASSES.md}
      >
        <LogoDefs uid={uid} tone={tone} />
        <g transform="translate(2, 2)">
          <LogoMarkPaths uid={uid} />
        </g>
      </svg>
      <span
        className={`font-display font-extrabold tracking-tight leading-none ${
          LOCKUP_TEXT_SIZE_CLASSES[size] || LOCKUP_TEXT_SIZE_CLASSES.md
        }`}
      >
        <span className={isDark ? "text-white" : "text-[#021B4A]"}>Credi</span>
        <span className="bg-[linear-gradient(180deg,_#F4CB78_0%,_#E2B05B_48%,_#AC742E_100%)] bg-clip-text text-transparent">
          Fi
        </span>
      </span>
    </span>
  );
}
