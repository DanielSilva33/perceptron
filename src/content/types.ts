// The content model: what docs/SPEC.md asks of a stage, as types. check.ts has the same fields with the rules a type
// cannot hold, and does not compile if it misses one.
//
// `Id`: lower case, digits and hyphens. Unique among things of its kind in the whole site, not only in its stage. The
// progress is saved under it, so it never changes once published.
//
// `Prose`: text that may link inside the site, as [words](glossary:<id>), [words](stage:<id>) or [words](lesson:<id>).
// No other markup. An outside link is never in the text: it is an item or a source, where it has the date of its check.
// A plain `string` takes no link.
//
// Nothing is optional. What is not written yet is an empty list or null, so a forgotten field is never taken for one.

export type Id = string;
export type Prose = string;
/** A real day, YYYY-MM-DD. */
export type IsoDate = string;

export const ITEM_TYPES = ["class", "video", "article", "paper"] as const;
export const LANGUAGES = ["pt", "en"] as const;
export const LEVELS = ["beginner", "intermediate", "advanced"] as const;
/** Paid with no free part never enters, so it has no value here. */
export const ACCESS = ["free", "partly_free"] as const;

/** A link to another site, opened by someone on `checkedOn`. */
export interface OutsideLink {
  title: string;
  /** A person or an institution. */
  author: string;
  url: string;
  checkedOn: IsoDate;
}

/** The kinds of block that draw. Every lesson has at least one: check.ts refuses a lesson with none. */
export const DRAWINGS = ["diagram", "plot", "bars", "grid", "network"] as const;

export type Block =
  | { kind: "text"; text: Prose }
  | { kind: "list"; items: readonly Prose[] }
  | { kind: "table"; head: readonly string[]; rows: readonly (readonly Prose[])[] }
  /** Steps drawn in a line, each leading to the next. */
  | { kind: "diagram"; caption: string; steps: readonly { title: string; text: Prose }[] }
  /** Arrows, lines and points on two axes, for an idea that is a shape. */
  | {
    kind: "plot";
    caption: string;
    /** What the drawing shows, for who cannot see it. */
    description: string;
    /** The names of the axes. */
    x: string;
    y: string;
    /** One unit is as long on both axes, so an angle is drawn as it is. */
    sameScale: boolean;
    lines: readonly { label: string; points: readonly Point[] }[];
    arrows: readonly { label: string; from: Point; to: Point }[];
    /** Things that happened. `expected` is the height a model gives there: a line joins the two, as long as the error. */
    points: readonly { label: string; at: Point; expected: number | null }[];
  }
  /** Amounts side by side. A bar starts at zero, and one as long as the drawing is `most` of its group. */
  | { kind: "bars"; caption: string; groups: readonly { title: string; most: number; bars: readonly { label: string; value: number; text: string }[] }[] }
  /** Weights as shades: the stronger, the further from zero, and full at `most`. The number is in the cell. A cell with
   * no value is one that cannot have any, as the future under a mask. */
  | {
    kind: "grid";
    caption: string;
    /** What the first column has. */
    corner: string;
    most: number;
    columns: readonly string[];
    rows: readonly { label: string; cells: readonly { value: number | null; text: string }[] }[];
  }
  /** Circles in columns, joined by arrows. An arrow goes from one label to another, to either side. */
  | {
    kind: "network";
    caption: string;
    /** What the drawing shows, for who cannot see it. It says every label and every value. */
    description: string;
    layers: readonly (readonly { label: string; value: string }[])[];
    links: readonly { from: string; to: string; label: string }[];
  };

export type Point = readonly [x: number, y: number];

/** One idea, in plain words. */
export interface Lesson {
  id: Id;
  title: string;
  minutes: number;
  body: readonly Block[];
  /** How sure the lesson is of what it says. */
  standing: { known: Prose; simplified: Prose; debated: Prose };
  /** Behind every number and every claim about a model. Empty when it has none yet, and the page says so. */
  sources: readonly OutsideLink[];
}

/** A class, video, article or paper by someone else. */
export interface ContentItem extends OutsideLink {
  id: Id;
  type: (typeof ITEM_TYPES)[number];
  language: (typeof LANGUAGES)[number];
  level: (typeof LEVELS)[number];
  /** Time to watch it, or an estimate of the time to read it. */
  minutes: number;
  access: (typeof ACCESS)[number];
  /** One line: why it is worth the time. */
  why: Prose;
  /** Essential, or extra. */
  essential: boolean;
}

export interface Exercise {
  id: Id;
  title: string;
  minutes: number;
  task: readonly Block[];
  /** How he knows he finished. */
  doneWhen: Prose;
}

export interface Question {
  id: Id;
  question: Prose;
  answer: Prose;
}

export interface Stage {
  /** Also its address. */
  id: Id;
  /** Its place in the roadmap, from 0. */
  number: number;
  title: string;
  /** The question it answers: its goal in one line. */
  question: string;
  /** Why it matters, in two or three sentences. Null only while the stage has no lesson. */
  why: Prose | null;
  lessons: readonly Lesson[];
  items: readonly ContentItem[];
  exercise: Exercise | null;
  questions: readonly Question[];
  /** False while any of it is still to be written. Only the content check reads it: he finishes what the stage has today. */
  complete: boolean;
}

export interface Term {
  id: Id;
  term: string;
  /** One sentence. */
  definition: Prose;
}

export interface Content {
  stages: readonly Stage[];
  glossary: readonly Term[];
}
