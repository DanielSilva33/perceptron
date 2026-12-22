// Ported from harnaissance (MIT), web/src/ui/Button.tsx; changed: a link that looks like the button, no close button. Licence: THIRD_PARTY/harnaissance/LICENSE.
import type { ComponentProps } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export { Button };

/** A link with the button's look: it goes somewhere, a Button does something. */
export function ButtonLink({ className, ...rest }: ComponentProps<"a">) {
  return <a data-slot="button" className={cn(buttonVariants(), className)} {...rest} />;
}
