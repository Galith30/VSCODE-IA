import type { ReactNode, Ref } from "react";

import { IconeAlerte, IconeInfo } from "./icones";

type Props = { children: ReactNode; ref?: Ref<HTMLDivElement> };

const base = "flex items-start gap-2.5 rounded-md border px-3.5 py-3";

export function EncadreErreur({ children, ref }: Props) {
  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className={`${base} border-danger-border bg-danger-soft text-danger`}
    >
      <IconeAlerte className="mt-0.5 size-[18px]" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function EncadreInfo({ children, ref }: Props) {
  return (
    <div
      ref={ref}
      tabIndex={ref ? -1 : undefined}
      role="status"
      className={`${base} border-border bg-surface-sunken text-text`}
    >
      <IconeInfo className="mt-0.5 size-[18px] text-text-muted" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
