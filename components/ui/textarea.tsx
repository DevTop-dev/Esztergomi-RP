import { cn } from "@/lib/utils";
export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" data-lenis-prevent className={cn("input", className)} {...props} />;
}
