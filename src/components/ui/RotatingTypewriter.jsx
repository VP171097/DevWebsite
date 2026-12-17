"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Loops through `words`, typing each one out, holding it, then deleting it.
 * The caret is rendered as a sibling so a gradient `bg-clip-text` on the
 * text span never swallows it.
 */
export default function RotatingTypewriter({
  words = [],
  typingSpeed = 65,
  deletingSpeed = 32,
  holdMs = 1900,
  className,
  caretClassName,
}) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState("typing"); // typing | holding | deleting
  const reduced = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) setText(words[0] || "");
  }, [words]);

  useEffect(() => {
    if (reduced.current || words.length === 0) return;
    const word = words[wordIndex % words.length];

    if (phase === "holding") {
      const t = setTimeout(() => setPhase("deleting"), holdMs);
      return () => clearTimeout(t);
    }

    if (phase === "typing") {
      if (text === word) {
        setPhase(words.length > 1 ? "holding" : "done");
        return;
      }
      const t = setTimeout(
        () => setText(word.slice(0, text.length + 1)),
        typingSpeed
      );
      return () => clearTimeout(t);
    }

    if (phase === "deleting") {
      if (text === "") {
        setWordIndex((i) => (i + 1) % words.length);
        setPhase("typing");
        return;
      }
      const t = setTimeout(() => setText(word.slice(0, text.length - 1)), deletingSpeed);
      return () => clearTimeout(t);
    }
  }, [text, phase, wordIndex, words, typingSpeed, deletingSpeed, holdMs]);

  return (
    <>
      <span className={className} aria-live="polite">
        {text}
      </span>
      <span
        aria-hidden="true"
        className={cn("typewriter-caret", caretClassName)}
      />
    </>
  );
}
