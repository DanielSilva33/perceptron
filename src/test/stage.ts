import type { Stage } from "@/content";

/** A stage with no content yet, for a test that needs only some of its fields. */
export const stage = (fields: Pick<Stage, "id" | "number" | "title"> & Partial<Stage>): Stage => ({
  question: "Para quê?", why: null, lessons: [], items: [], exercise: null, questions: [], complete: false, ...fields,
});
