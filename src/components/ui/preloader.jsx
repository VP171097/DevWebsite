import React from "react";

/**
 * Data-pipeline preloader: three stage nodes with packets streaming
 * between them. Pure inline SVG and CSS so it costs nothing on the
 * critical path — it previously streamed a Lottie animation from a
 * third-party host before the site could render anything.
 */
const Preloader = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-black z-50">
    <div className="flex flex-col items-center gap-5">
      <svg
        width="190"
        height="56"
        viewBox="0 0 190 56"
        fill="none"
        role="img"
        aria-label="Loading"
      >
        <defs>
          <linearGradient id="pl-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7c5cf6" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#e0529c" />
          </linearGradient>
        </defs>

        {/* rail */}
        <line x1="26" y1="28" x2="164" y2="28" stroke="rgba(168,85,247,.22)" strokeWidth="2" />

        {/* source: a small data store */}
        <g stroke="url(#pl-grad)" strokeWidth="2" fill="none">
          <ellipse cx="26" cy="19" rx="11" ry="4" />
          <path d="M15 19v9c0 2.2 4.9 4 11 4s11-1.8 11-4v-9" />
        </g>

        {/* transform stage */}
        <rect x="83" y="17" width="24" height="22" rx="6"
              stroke="url(#pl-grad)" strokeWidth="2" fill="none" />
        <path d="M89 28h12M95 23v10" stroke="url(#pl-grad)" strokeWidth="2" strokeLinecap="round" />

        {/* sink: stacked gold layers */}
        <g stroke="url(#pl-grad)" strokeWidth="2" fill="none">
          <path d="M153 22l11-5 11 5-11 5z" />
          <path d="M153 30l11 5 11-5" />
        </g>

        {/* packets travelling the rail */}
        <circle className="pl-packet pl-p1" cy="28" r="3.5" fill="#a855f7" />
        <circle className="pl-packet pl-p2" cy="28" r="3.5" fill="#c084fc" />
        <circle className="pl-packet pl-p3" cy="28" r="3.5" fill="#e0529c" />
      </svg>

      <p className="text-[10px] tracking-[0.34em] uppercase text-neutral-500 font-bold">
        Building pipeline
      </p>
    </div>
  </div>
);

export default Preloader;
