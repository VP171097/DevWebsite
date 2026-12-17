"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Github, Flame, GitCommitHorizontal, CalendarDays } from "lucide-react";
import { fetchGitHubContributionCalendar, fetchGitHubUser } from "@/lib/github";
import { Reveal } from "@/components/ui/Reveal";

const GITHUB_USER = "VP171097";
const PROFILE_URL = `https://github.com/${GITHUB_USER}`;
// Purple ramp for the cells; empty follows the theme.
const LEVEL_COLORS = [
  "var(--gh-empty)",
  "#d8b4fe",
  "#b57bf3",
  "#9333ea",
  "#6b21a8",
];

// The snake is deliberately green so it never blends into the purple grid.
// Head first, then a tapering tail.
const SNAKE_COLORS = ["#34d399", "#2bbd8f", "#22a97f", "#179c70"];
const SNAKE_SCALE = [1, 0.78, 0.58, 0.42];
const SNAKE_LEN = SNAKE_COLORS.length;
const SNAKE_STEP_MS = 55;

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
  // loading   -> still fetching
  // ready     -> contribution calendar available, full section
  // partial   -> calendar unavailable, but the profile API answered
  // unavailable -> nothing to show, section stays out of the page
  const [state, setState] = useState("loading");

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
      // The contributions API is a third party and can rate-limit or go
      // down. When it does, keep whatever the GitHub profile API gave us
      // rather than dropping the whole section.
      setState(cal ? "ready" : usr ? "partial" : "unavailable");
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

  // ---- Snake: crawls the grid in a serpentine and eats filled cells ----
  const path = useMemo(() => {
    if (!weeks.length) return [];
    const p = [];
    for (let row = 0; row < 7; row++) {
      const cols = [...weeks.keys()];
      if (row % 2 === 1) cols.reverse();
      for (const col of cols) p.push(`${col}-${row}`);
    }
    return p;
  }, [weeks]);

  const [head, setHead] = useState(0);
  const [eatenCells, setEatenCells] = useState(() => new Set());

  useEffect(() => {
    if (!path.length || !inView || state !== "ready") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const id = setInterval(() => {
      setHead((h) => {
        const next = h + 1;
        if (next >= path.length + SNAKE_LEN) {
          setEatenCells(new Set()); // regrow and loop
          return 0;
        }
        const key = path[next];
        if (key) {
          setEatenCells((prev) => {
            const copy = new Set(prev);
            copy.add(key);
            return copy;
          });
        }
        return next;
      });
    }, SNAKE_STEP_MS);

    return () => clearInterval(id);
  }, [path, inView, state]);

  const eatenPct = useMemo(() => {
    if (!path.length) return 0;
    return Math.min(100, Math.round((head / path.length) * 100));
  }, [head, path]);

  // key -> segment index (0 = head), for colouring
  const snakeIndex = useMemo(() => {
    const m = new Map();
    for (let i = 0; i < SNAKE_LEN; i++) {
      const key = path[head - i];
      if (key && !m.has(key)) m.set(key, i);
    }
    return m;
  }, [head, path]);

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
        ) : state === "partial" ? (
          /* Contributions API unreachable: show the profile figures we do
             have and say the graph is missing, rather than invent numbers. */
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 py-2">
            The contribution graph is unavailable right now. See the full
            activity on{" "}
            <a
              href={PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="grad-text font-semibold underline underline-offset-2"
            >
              GitHub
            </a>
            .
          </p>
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

            {/* Heatmap — fills the full width, with a snake crawling it */}
            <div className="w-full pb-1">
              {/* Month ruler: one row, each label pinned to its own column */}
              <div
                className="grid mb-1.5 ml-[26px] h-4"
                style={{
                  gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
                  columnGap: "3px",
                }}
              >
                {monthLabels.map(({ index, label }) => (
                  <span
                    key={`${label}-${index}`}
                    className="text-[10px] text-neutral-500 dark:text-neutral-400 font-medium whitespace-nowrap"
                    style={{ gridRow: 1, gridColumnStart: index + 1 }}
                  >
                    {label}
                  </span>
                ))}
              </div>

              <div className="flex gap-[3px] w-full">
                {/* Weekday gutter */}
                <div className="flex flex-col gap-[3px] shrink-0 w-[23px] justify-between">
                  {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
                    <span
                      key={i}
                      className="flex-1 text-[9px] leading-none flex items-center text-neutral-500 dark:text-neutral-400"
                    >
                      {d}
                    </span>
                  ))}
                </div>

                {/* Cell grid */}
                <div
                  className="grid gap-[3px] flex-1 min-w-0"
                  style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                >
                  {weeks.map((week, col) => (
                    <div key={col} className="grid grid-rows-7 gap-[3px]">
                      {week.map((day, row) => {
                        if (!day) return <span key={row} className="aspect-square" />;

                        const key = `${col}-${row}`;
                        const snakeAt = snakeIndex.get(key);
                        const eaten = eatenCells.has(key);
                        const level = eaten ? 0 : Math.min(day.level ?? 0, 4);

                        return (
                          <span
                            key={day.date}
                            title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
                            className="gh-cell rounded-[2px] aspect-square w-full"
                            style={{
                              backgroundColor:
                                snakeAt !== undefined
                                  ? SNAKE_COLORS[snakeAt]
                                  : LEVEL_COLORS[level],
                              boxShadow:
                                snakeAt !== undefined
                                  ? `0 0 8px ${SNAKE_COLORS[snakeAt]}`
                                  : "none",
                              // head full size, tail tapering away behind it
                              transform:
                                snakeAt !== undefined
                                  ? `scale(${SNAKE_SCALE[snakeAt]})`
                                  : undefined,
                              animationDelay: `${col * 0.011 + row * 0.014}s`,
                            }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Snake progress: how much of the year it has eaten */}
              <div className="mt-3 h-1.5 w-full rounded-full overflow-hidden bg-[var(--gh-empty)]">
                <div
                  className="h-full rounded-full transition-[width] duration-200 ease-linear"
                  style={{
                    width: `${eatenPct}%`,
                    background: "linear-gradient(90deg, #34d399, #2bbd8f)",
                  }}
                />
              </div>

              {/* Legend */}
              <div className="flex items-center justify-end gap-1.5 mt-3 text-[10px] text-neutral-500 dark:text-neutral-400">
                <span>Less</span>
                {LEVEL_COLORS.map((c, i) => (
                  <span
                    key={i}
                    className="w-[9px] h-[9px] rounded-[2px]"
                    style={{ backgroundColor: c }}
                  />
                ))}
                <span>More</span>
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
