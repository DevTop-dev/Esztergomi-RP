"use client";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

export function SheetContent({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fade fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm" />
      <Dialog.Content data-lenis-prevent aria-describedby={undefined} className="sheet fixed inset-y-0 right-0 z-[70] flex w-full max-w-sm flex-col overflow-y-auto border-l border-white/10 bg-void px-6 pt-4 pb-10">
        <div className="mb-4 flex items-center justify-between">
          <Dialog.Title className="font-display font-bold">{title}</Dialog.Title>
          <Dialog.Close className="grid size-11 place-items-center rounded border border-white/15" aria-label="Menü bezárása"><X size={20} /></Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
