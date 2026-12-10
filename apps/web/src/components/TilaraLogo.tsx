interface TilaraLogoProps {
  size?: number;
  variant?: "color" | "light";
}

export function TilaraLogo({ size = 28, variant = "color" }: TilaraLogoProps) {
  const darkFill = variant === "light" ? "#FFFFFF" : "#0B1120";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width={size}
      height={size}
      aria-hidden="true"
      className="shrink-0"
    >
      <path fill={darkFill} d="M24 52 H120 L92 84 H44 C32 84 24 74 24 62 Z" />
      <path fill={darkFill} d="M68 100 H108 V208 L68 168 Z" />
      <path fill="#059669" d="M120 116 L152 84 V180 L120 212 Z" />
      <path
        fill="#00D492"
        d="M120 116 L184 52 H232 C232 68 222 84 204 84 H152 V136 L120 168 Z"
      />
    </svg>
  );
}
