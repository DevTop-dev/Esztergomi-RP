"use client";
import { AlertDialog as A } from "radix-ui";
import { Button } from "./button";

export function ConfirmDialog({ trigger, title, text, confirm, onConfirm }: { trigger: React.ReactNode; title: string; text: string; confirm: string; onConfirm: () => void }) {
  return (
    <A.Root>
      <A.Trigger asChild>{trigger}</A.Trigger>
      <A.Portal>
        <A.Overlay className="fade fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm" />
        <A.Content className="glass pop fixed top-1/2 left-1/2 z-[70] w-[min(28rem,100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-graphite p-7">
          <A.Title className="text-xl font-bold">{title}</A.Title>
          <A.Description className="mt-2 text-mist">{text}</A.Description>
          <div className="mt-6 flex justify-end gap-3">
            <A.Cancel asChild><Button variant="outline">Mégse</Button></A.Cancel>
            <A.Action asChild><Button onClick={onConfirm}>{confirm}</Button></A.Action>
          </div>
        </A.Content>
      </A.Portal>
    </A.Root>
  );
}
