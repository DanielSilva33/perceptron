import { pt, type Text } from "./pt";

export type { Text };

/** The site's words. Components read them from here and hold none of their own (lint-enforced). */
export const text: Text = pt;
