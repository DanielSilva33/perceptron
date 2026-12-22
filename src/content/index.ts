// What the site teaches, as data. Empty until the content model lands; the pages already read it from here.

/** What the menu and the page titles need from a stage. `id` is its address: lower case, digits and hyphens. */
export interface Stage {
  id: string;
  number: number;
  title: string;
}

export const stages: readonly Stage[] = [];
