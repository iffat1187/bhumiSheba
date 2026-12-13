"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown, Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { copyFor, type Locale } from "@/lib/locale";
import { themeAttribute, themeStorageKey } from "@/lib/theme";

type Theme = "system" | "light" | "dark";

const themes: { value: Theme; label: string; icon: LucideIcon }[] = [
  { value: "system", label: "ডিভাইস অনুযায়ী", icon: Monitor },
  { value: "light", label: "হালকা", icon: Sun },
  { value: "dark", label: "গাঢ়", icon: Moon },
];

const englishThemes: typeof themes = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: [themeAttribute] });
  return () => observer.disconnect();
}

function getTheme(): Theme {
  const theme = document.documentElement.getAttribute(themeAttribute);
  return theme === "light" || theme === "dark" ? theme : "system";
}

function getServerTheme(): Theme {
  return "system";
}

function setTheme(theme: Theme | null) {
  if (!theme) return;

  if (theme === "system") {
    document.documentElement.removeAttribute(themeAttribute);
  } else {
    document.documentElement.setAttribute(themeAttribute, theme);
  }

  try {
    window.localStorage.setItem(themeStorageKey, theme);
  } catch {
    // The selection still applies to this page if storage is unavailable.
  }
}

export function ThemeControl({ showLabel = false, locale = "bn" }: { showLabel?: boolean; locale?: Locale }) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  const options = locale === "en" ? englishThemes : themes;
  const Icon = options.find(({ value }) => value === theme)?.icon ?? Monitor;

  return (
    <div className="theme-control">
      <Select.Root<Theme> value={theme} onValueChange={setTheme} items={options} modal={false}>
        <Select.Label className={showLabel ? "theme-label" : "sr-only"}>{copyFor(locale)("থিম", "Theme")}</Select.Label>
        <Select.Trigger render={<Button variant="outline" className="theme-trigger" />}>
          <Icon aria-hidden="true" />
          <Select.Value className="theme-value" />
          <Select.Icon render={<ChevronDown aria-hidden="true" />} />
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner className="theme-positioner" align="end" alignItemWithTrigger={false} sideOffset={6}>
            <Select.Popup className="theme-popup">
              <Select.List>
                {options.map(({ value, label, icon: OptionIcon }) => (
                  <Select.Item className="theme-option" key={value} value={value}>
                    <OptionIcon aria-hidden="true" />
                    <Select.ItemText>{label}</Select.ItemText>
                    <Select.ItemIndicator><Check aria-hidden="true" /></Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
