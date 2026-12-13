import type { ReactNode } from "react";

export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="pt-10 pb-6 sm:pt-14">
      <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
      {lead && <p className="mt-4 max-w-2xl text-xl text-muted">{lead}</p>}
      {children}
    </div>
  );
}
