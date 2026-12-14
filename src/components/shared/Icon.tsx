export type IconName =
  | "arrow-left" | "arrow-right" | "arrow-up-right" | "calendar" | "check-circle" | "chevron-down" | "clock" | "mail"
  | "map-pin" | "menu" | "phone" | "play" | "pause" | "plus" | "user" | "close";

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return <span className={`tg-i tg-i--${name} ${className}`.trim()} aria-hidden="true" />;
}

/** Brand arrow disc used inside buttons and links. */
export function Disc({ icon = "arrow-up-right", variant = "" }: { icon?: IconName; variant?: string }) {
  return (
    <span className={`tg-disc ${variant}`.trim()}>
      <Icon name={icon} />
    </span>
  );
}
