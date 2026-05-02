/**
 * FinFlowLogo — unique SVG logo for FinFlow.
 *
 * Props:
 *   size     {number}  Height/width in px (default: 36)
 *   showText {boolean} Whether to show "FinFlow" text beside logo (default: true)
 *   dark     {boolean} White text for dark backgrounds (default: false)
 */
export default function FinFlowLogo({ size = 36, showText = true, dark = false }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="FinFlow logo"
      >
        <defs>
          <linearGradient id="ff-grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#f97316" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        {/* Background rounded square — coral/orange */}
        <rect width="40" height="40" rx="10" fill="url(#ff-grad1)" />
        {/* Stylized "F" */}
        <rect x="10" y="9"  width="4"  height="22" rx="2" fill="white" />
        <rect x="10" y="9"  width="16" height="4"  rx="2" fill="white" />
        <rect x="10" y="18" width="12" height="4"  rx="2" fill="white" />
        {/* Flow curve */}
        <path d="M20 27 Q28 27 28 20 Q28 15 24 13" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M22 11 L24 13 L20 14" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {/* Accent dot */}
        <circle cx="28" cy="29" r="3"   fill="white" opacity="0.3" />
        <circle cx="28" cy="29" r="1.5" fill="white" opacity="0.8" />
      </svg>

      {showText && (
        <span className="font-bold text-xl tracking-tight">
          <span className={dark ? 'text-white' : 'text-primary-700'}>Fin</span>
          <span className={dark ? 'text-accent-300' : 'text-accent-500'}>Flow</span>
        </span>
      )}
    </div>
  );
}
