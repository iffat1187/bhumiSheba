import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { WorkspaceNavigation } from "./workspace-navigation";

export const privateMetadata: Metadata = {
  robots: { index: false, follow: false },
};

export async function WorkspaceShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  // Protected pages preserve their own return URL, including guide context.
  if (!user) return children;
  return (
    <div className="min-h-svh bg-[#fafcf9] text-[#172f2c] min-[801px]:grid min-[801px]:grid-cols-[236px_minmax(0,1fr)] has-[.voice-rail]:bg-black has-[.voice-rail]:text-white min-[801px]:has-[.voice-rail]:grid-cols-[66px_minmax(0,1fr)]">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-lg focus:bg-white focus:p-3 focus:text-black"
        href="#workspace-content"
      >
        Skip to content
      </a>
      <WorkspaceNavigation role={user.role} />
      <div
        className="mx-auto min-w-0 w-full max-w-[1530px] [.voice-rail~&]:max-w-none"
        id="workspace-content"
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  );
}
