import { cn } from "@/lib/utils";

export function Logo({
  className,
  showText = true,
  size = 36,
}: {
  className?: string;
  showText?: boolean;
  size?: number;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        role="img"
        aria-label="Campus360"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="1" y="1" width="38" height="38" rx="11" fill="#181818" stroke="#313131" />
        <circle cx="20" cy="20" r="9" stroke="#FFFFFF" strokeWidth="2" fill="none" />
        <circle cx="20" cy="20" r="3.2" fill="#FFFFFF" />
        <circle cx="29" cy="20" r="2" fill="#9B9B9B" />
      </svg>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-semibold tracking-tight text-white">
            Campus360
          </span>
          <span className="text-xs font-normal leading-4 text-[#9B9B9B]">
            Smarter Campuses
          </span>
        </div>
      )}
    </div>
  );
}
