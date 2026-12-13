"use client";

import { useEffect, useRef, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className: string;
  enabled?: boolean;
};

export function RevealList({ as = "ul", ...props }: RevealProps & { as?: "ul" | "ol" }) {
  return <RevealGroup as={as} {...props} />;
}

export function RevealGroup({ as: Group = "div", children, className, enabled = true }: RevealProps & {
  as?: "div" | "ul" | "ol";
}) {
  const group = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = group.current;
    if (!enabled || !element || typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        for (const item of target === element ? element.children : [target]) {
          item.setAttribute("data-entering", "true");
        }
      }
    }, { threshold: 0.15 });

    for (const item of Group === "div" ? [element] : element.children) observer.observe(item);
    return () => observer.disconnect();
  }, [Group, enabled]);

  return (
    <Group
      className={className}
      ref={(element: HTMLElement | null) => { group.current = element; }}
      role={Group === "div" ? undefined : "list"}
      data-reveal={enabled ? "" : undefined}
      onAnimationEnd={(event) => {
        if (!event.nativeEvent.pseudoElement && event.target instanceof HTMLElement &&
          event.target.parentElement === event.currentTarget) {
          event.target.removeAttribute("data-entering");
        }
      }}
    >
      {children}
    </Group>
  );
}
