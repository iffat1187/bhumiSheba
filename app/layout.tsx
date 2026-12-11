import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Calling Agent | Interactive AI call demo",
  description:
    "Explore a sample calling-agent conversation and see how a caller can move from the first question to a clear next step.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
