import React from "react";

/**
 * Scroll hint. Was a Lottie streamed from a third-party host on every
 * home-page load; now plain SVG and CSS so it costs nothing.
 */
export const Scrollui = () => (
  <div className="flex flex-col items-center gap-1.5" aria-hidden="true">
    <div className="scroll-mouse">
      <span className="scroll-wheel" />
    </div>
    <svg width="14" height="9" viewBox="0 0 14 9" fill="none" className="scroll-chev">
      <path d="M1 1l6 6 6-6" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);
