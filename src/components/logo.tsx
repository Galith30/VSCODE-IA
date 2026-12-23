import { IconeConstellation } from "./icones";

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-[0.9375rem] font-semibold text-text">
      <span className="grid size-[30px] shrink-0 place-items-center rounded-md bg-primary text-on-primary">
        <IconeConstellation />
      </span>
      NexaMind AI
    </span>
  );
}
