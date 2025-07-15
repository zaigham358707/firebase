import type { SVGProps } from "react";

export function MediaVerseLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
        <path d="M12.5 2.5L21.5 8L12.5 13.5L3.5 8L12.5 2.5Z" fill="hsl(var(--primary))" opacity="0.5"/>
        <path d="M3.5 16L12.5 21.5L21.5 16" />
        <path d="M3.5 12L12.5 17.5L21.5 12" />
    </svg>
  );
}
