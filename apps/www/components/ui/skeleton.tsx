/*! @license MIT | baseui-cn/skeleton | https://baseui-cn.com */
import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-bcn="skeleton"
      data-slot="skeleton"
      className={cn(
        "animate-pulse motion-reduce:animate-none rounded-[min(var(--radius,6px),6px)] bg-foreground/10",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
