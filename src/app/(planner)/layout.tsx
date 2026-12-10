/** Full-screen layout for the 3D planner: no site header/footer, no smooth scrolling. */
export default function PlannerLayout({ children }: LayoutProps<"/">) {
  return <div className="min-h-svh bg-paper">{children}</div>;
}
