"use client";
import { Check, ChevronDown } from "lucide-react";
import { Select as S } from "radix-ui";
import { cn } from "@/lib/utils";

export const Select = S.Root;
export const SelectValue = S.Value;

export function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof S.Trigger>) {
  return (
    <S.Trigger className={cn("input flex items-center justify-between gap-3 text-left data-[placeholder]:text-mist", className)} {...props}>
      {children}<S.Icon><ChevronDown className="size-4 text-mist" /></S.Icon>
    </S.Trigger>
  );
}
export function SelectContent({ children, ...props }: React.ComponentProps<typeof S.Content>) {
  return (
    <S.Portal>
      <S.Content data-lenis-prevent position="popper" sideOffset={6} className="pop z-[80] max-h-72 w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-white/15 bg-graphite shadow-2xl" {...props}>
        <S.Viewport className="p-1.5">{children}</S.Viewport>
      </S.Content>
    </S.Portal>
  );
}
export function SelectItem({ children, ...props }: React.ComponentProps<typeof S.Item>) {
  return (
    <S.Item className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2.5 text-sm outline-none select-none data-[highlighted]:bg-white/10" {...props}>
      <S.ItemText>{children}</S.ItemText><S.ItemIndicator><Check className="size-4" /></S.ItemIndicator>
    </S.Item>
  );
}
