"use client";
import React from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Shared section header: eyebrow label, accent icon chip, title, optional
 * description and a right-hand action slot. Every top-level section uses
 * this so headings line up in size, weight and spacing across the page.
 */
export default function SectionHeading({
  eyebrow,
  icon: Icon,
  title,
  titleId,
  description,
  action,
  className,
}) {
  return (
    <Reveal className={cn("mb-7", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}

          <div className="flex items-center gap-3 mt-3">
            {Icon && (
              <div className="bg-amber-400 p-2 rounded-md shadow-md shadow-amber-500/20 shrink-0">
                <Icon size={20} className="text-slate-950" />
              </div>
            )}
            <h2
              id={titleId}
              className="section-title text-2xl sm:text-3xl font-black tracking-tight"
            >
              {title}
            </h2>
          </div>
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>

      {description && (
        <p className="section-sub text-xs md:text-sm mt-3 leading-relaxed max-w-2xl">
          {description}
        </p>
      )}
    </Reveal>
  );
}
