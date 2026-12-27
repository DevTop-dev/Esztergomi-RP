"use client";
import { Check } from "lucide-react";
import { Checkbox as C } from "radix-ui";
import { cn } from "@/lib/utils";

export function Checkbox({ className, ...props }: React.ComponentProps<typeof C.Root>) {
  return (
    <C.Root className={cn("grid size-5 shrink-0 cursor-pointer place-items-center rounded border border-white/30 bg-black/50 transition data-[state=checked]:border-bone data-[state=checked]:bg-bone data-[state=checked]:text-void", className)} {...props}>
      <C.Indicator className="pop"><Check className="size-3.5" strokeWidth={3} /></C.Indicator>
    </C.Root>
  );
}
