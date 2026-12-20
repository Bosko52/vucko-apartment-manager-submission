import type { ReactNode } from "react";

type PageHeaderProps = { title: string; text?: string; action?: ReactNode };

export function PageHeader({ title, text, action }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
        {text ? <p className="mt-1.5 text-sm text-muted-foreground">{text}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
