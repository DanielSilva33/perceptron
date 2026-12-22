// Ported from harnaissance (MIT), web/src/components/ui/button.tsx; changed: always a <button>, no asChild, one look, the shape and
// the states of every control (ui/Control.css). Licence: THIRD_PARTY/harnaissance/LICENSE.
import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

// `not-disabled` and not `enabled`: a link has no enabled state, and it has the same hover.
const buttonVariants = cva(
  "inline-flex items-center justify-center min-h-(--control) px-(--control-x) py-1.5 font-sans text-base leading-[1.35] font-medium text-foreground bg-secondary border border-border rounded-button cursor-pointer not-disabled:hover:bg-hover not-disabled:hover:border-border-strong disabled:opacity-(--disabled) disabled:cursor-default",
);

/** The one button. `type` defaults to "button": pass `type="submit"` for the one that submits a form. */
const Button = React.forwardRef<HTMLButtonElement, React.ComponentProps<"button">>(function Button({ className, type = "button", ...props }, ref) {
  return <button ref={ref} data-slot="button" type={type} className={cn(buttonVariants(), className)} {...props} />;
});

export { Button, buttonVariants };
