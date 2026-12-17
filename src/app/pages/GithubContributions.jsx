"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { Github, Flame, GitCommitHorizontal, CalendarDays } from "lucide-react";
import { fetchGitHubContributionCalendar, fetchGitHubUser } from "@/lib/github";
import { Reveal } from "@/components/ui/Reveal";

const GITHUB_USER = "VP171097";
const PROFILE_URL = `https://github.com/${GITHUB_USER}`;
const LEVEL_ALPHA = [0, 0.28, 0.5, 0.74, 1];

/** Counts from 0 up to `target` with an ease-out curve, once `active` flips true. */
function useCountUp(target, active, duration = 1600) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active || !target) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setValue(target);
      return;
    }

    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      // easeOutExpo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setValue(Math.round(target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active, duration]);

  return value;
}

/** Longest run of consecutive days with at least one contribution. */
function longestStreak(days) {
  let best = 0;
  let run = 0;
  for (const d of days) {
    if ((d.count || 0) > 0) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  return best;
}

const GithubContributions = () => {
  const [calendar, setCalendar] = useState(null);
  const [user, setUser] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | unavailable

  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [cal, usr] = await Promise.all([
        fetchGitHubContributionCalendar(GITHUB_USER),
        fetchGitHubUser(GITHUB_USER),
      ]);
      if (cancelled) return;
      setCalendar(cal);
      setUser(usr);
      setState(cal ? "ready" : "unavailable");
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Bucket the flat day list into calendar weeks (columns of 7, Sun..Sat).
  const weeks = useMemo(() => {
    if (!calendar?.days?.length) return [];
    const out = [];
    let column = new Array(new Date(calendar.days[0].date).getDay()).fill(null);
    for (const day of calendar.days) {
      column.push(day);
      if (column.length === 7) {
        out.push(column);
        column = [];
      }
    }
    if (column.length) out.push([...column, ...new Array(7 - column.length).fill(null)]);
    return out;
  }, [calendar]);

  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = -1;
    weeks.forEach((week, i) => {
      const first = week.find(Boolean);
      if (!first) return;
      const month = new Date(first.date).getMonth();
      if (month !== lastMonth) {
        labels.push({ index: i, label: new Date(first.date).toLocaleString("en", { month: "short" }) });
        lastMonth = month;
      }
    });
    return labels;
  }, [weeks]);

  const total = calendar?.total ?? 0;
  const animatedTotal = useCountUp(total, inView && state === "ready");
  const streak = useMemo(() => (calendar ? longestStreak(calendar.days) : 0), [calendar]);
  const animatedStreak = useCountUp(streak, inView && state === "ready", 1200);
  const activeDays = useMemo(
    () => (calendar ? calendar.days.filter((d) => (d.count || 0) > 0).length : 0),
    [calendar]
  );
  const animatedActive = useCountUp(activeDays, inView && state === "ready", 1400);

  // Nothing fabricated: if GitHub is unreachable the section stays out of the page.
  if (state === "unavailable") return null;

  return (
    <section ref={sectionRef} className="w-full">
      <Reveal>
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-2xl sm:text-3xl font-black text-neutral-900 dark:text-white tracking-tight">
            GitHub Activity
          </h2>
          <span className="eyebrow text-[11px] sm:text-xs font-semibold tracking-widest uppercase">
            Live
          </span>
        </div>
      </Reveal>

      <div className="rounded-2xl bg-white/90 dark:bg-neutral-950/80 border border-neutral-200 dark:border-neutral-800 backdrop-blur-md shadow-md p-4 sm:p-6">
        {/* Header row: profile link */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-800 dark:text-neutral-200 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
          >
            <Github size={18} />
            <span>@{GITHUB_USER}</span>
          </a>
          {state === "ready" && (
            <span className="text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400 font-medium">
              {calendar.year} calendar year
            </span>
          )}
        </div>

        {state === "loading" ? (
          <div className="h-[150px] flex items-center justify-center text-sm text-neutral-500 dark:text-neutral-400">
            Loading GitHub activity…
          </div>
        ) : (
          <>
            {/* Animated counters */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-6">
              {[
                { icon: GitCommitHorizontal, value: animatedTotal, label: "Contributions" },
                { icon: Flame, value: animatedStreak, label: "Longest streak" },
                { icon: CalendarDays, value: animatedActive, label: "Active days" },
              ].map(({ icon: Icon, value, label }) => (
                <div
                  key={label}
                  className="p-3 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-800 flex flex-col items-center justify-center text-center"
                >
                  <Icon size={16} className="text-amber-500 dark:text-amber-400 mb-1" />
                  <span className="text-xl sm:text-3xl font-black text-neutral-900 dark:text-white tabular-nums">
                    {value.toLocaleString()}
                  </span>
                  <span className="text-[10px] sm:text-xs text-neutral-600 dark:text-neutral-400 font-medium mt-0.5">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Heatmap */}
            <div className="overflow-x-auto pb-1">
              <div className="min-w-[640px]">
                {/* Month ruler */}
                <div className="relative h-4 mb-1 ml-[22px]">
                  {monthLabels.map(({ index, label }) => (
                    <span
                      key={`${label}-${index}`}
                      className="absolute text-[10px] text-neutral-500 dark:text-neutral-400 font-medium"
                      style={{ left: `${index * 11}px` }}
                    >
                      {label}
                    </span>
                  ))}
                </div>

                <div className="flex gap-[3px]">
                  {/* Weekday gutter */}
                  <div className="flex flex-col gap-[3px] mr-1 w-[18px]">
                    {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
                      <span
                        key={i}
                        className="h-[8px] text-[8px] leading-[8px] text-neutral-500 dark:text-neutral-400"
                      >
                        {d}
                      </span>
                    ))}
                  </div>

                  {weeks.map((week, col) => (
                    <div key={col} className="flex flex-col gap-[3px]">
                      {week.map((day, row) => {
                        if (!day) {
                          return <span key={row} className="w-[8px] h-[8px]" />;
                        }
                        const level = Math.min(day.level ?? 0, 4);
                        const alpha = LEVEL_ALPHA[level];
                        return (
                          <motion.span
                            key={day.date}
                            title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
                            className="w-[8px] h-[8px] rounded-[2px] border border-neutral-200/70 dark:border-neutral-800"
                            style={{
                              backgroundColor:
                                alpha === 0
                                  ? "rgba(var(--accent-rgb), 0.07)"
                                  : `rgba(var(--accent-rgb), ${alpha})`,
                            }}
                            initial={{ opacity: 0, scale: 0.3 }}
                            animate={
                              inView
                                ? { opacity: 1, scale: 1 }
                                : { opacity: 0, scale: 0.3 }
                            }
                            transition={{
                              duration: 0.32,
                              delay: col * 0.012 + row * 0.015,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex items-center justify-end gap-1.5 mt-3 text-[10px] text-neutral-500 dark:text-neutral-400">
                  <span>Less</span>
                  {LEVEL_ALPHA.map((alpha, i) => (
                    <span
                      key={i}
                      className="w-[8px] h-[8px] rounded-[2px] border border-neutral-200/70 dark:border-neutral-800"
                      style={{
                        backgroundColor:
                          alpha === 0
                            ? "rgba(var(--accent-rgb), 0.07)"
                            : `rgba(var(--accent-rgb), ${alpha})`,
                      }}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </div>

            {/* Profile stats footer */}
            {user && (
              <div className="mt-5 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
                <span>
                  <strong className="text-neutral-900 dark:text-white">{user.publicRepos}</strong>{" "}
                  public repos
                </span>
                <span>
                  <strong className="text-neutral-900 dark:text-white">{user.followers}</strong>{" "}
                  followers
                </span>
                <span>
                  On GitHub since{" "}
                  <strong className="text-neutral-900 dark:text-white">{user.createdAt}</strong>
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default GithubContributions;
