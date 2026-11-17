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
      <div
        className="relative flex items-center justify-center rounded-xl"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40">
              <stop offset="0%" stopColor="#7865FF" />
              <stop offset="100%" stopColor="#00D4FF" />
            </linearGradient>
          </defs>
          <rect
            x="1"
            y="1"
            width="38"
            height="38"
            rx="11"
            fill="url(#logoGrad)"
            fillOpacity="0.12"
            stroke="url(#logoGrad)"
            strokeWidth="1.2"
          />
          <circle
            cx="20"
            cy="20"
            r="9"
            stroke="url(#logoGrad)"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="20" cy="20" r="3.2" fill="url(#logoGrad)" />
          <circle cx="29" cy="20" r="2" fill="#00D4FF" />
        </svg>
      </div>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-foreground">
            Campus<span className="text-gradient">360</span>
          </span>
          <span className="text-[10px] text-muted-foreground/70 tracking-wide">
            Smarter Campuses
          </span>
        </div>
      )}
    </div>
  );
}
