"use client";

import React, { useEffect, useRef, useState } from "react";

type RevealVariant = "up" | "fade" | "left" | "right" | "zoom";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Delay in milliseconds before the reveal transition starts. */
  delay?: number;
  variant?: RevealVariant;
  as?: "div" | "section" | "article" | "li" | "ul" | "span" | "header" | "figure" | "aside";
  style?: React.CSSProperties;
  id?: string;
}

/**
 * Scroll-triggered reveal wrapper. Content is visible without JavaScript
 * (the hidden state only applies when the `js` class is present on <html>)
 * and honours `prefers-reduced-motion` through globals.css.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
  as = "div",
  style,
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const Tag = as as React.ElementType;

  return (
    <Tag
      ref={ref as React.Ref<never>}
      id={id}
      data-variant={variant}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`.trim()}
      style={{ ...style, ["--reveal-delay" as string]: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
