import { cn } from "@/lib/utils"

export function InventoLogo({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      className={cn("h-8 w-auto", className)}
      {...props}
    >
      <g fill="hsl(var(--primary))">
        <path d="M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24Zm0 192a88 88 0 1 1 88-88a88.1 88.1 0 0 1-88 88Z" />
        <path d="M168 88h-24.81l-24-40H96v48H80V80H64v64h16v16h16v16h16V96h24v48h16V88Zm-56 37.51V104h10.49Z" />
      </g>
    </svg>
  )
}
