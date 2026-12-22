// Ported from harnaissance (MIT), web/src/ui/Button.tsx; changed: a link that looks like the button, no close button. Licence: THIRD_PARTY/harnaissance/LICENSE.
import type { ComponentProps } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export { Button };

/** A link with the button's look: it goes somewhere, a Button does something. */
export function ButtonLink({ className, ...rest }: ComponentProps<"a">) {
  return <a className={cn(buttonVariants(), "inline-flex items-center hover:border-border-strong phone:min-h-11", className)} {...rest} />;
}
