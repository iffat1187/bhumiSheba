import { privateMetadata, WorkspaceShell } from "@/components/workspace-shell";
export const metadata = privateMetadata;
export default function Layout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
