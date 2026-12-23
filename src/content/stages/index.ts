import type { Stage } from "../types";
import { map } from "./map";
import { maths } from "./maths";
import { learning } from "./learning";
import { neuralNetworks } from "./neural-networks";
import { textToNumbers } from "./text-to-numbers";
import { transformers } from "./transformers";
import { training } from "./training";
import { assistant } from "./assistant";
import { answering } from "./answering";
import { memory } from "./memory";
import { everyday } from "./everyday";
import { agents } from "./agents";
import { trust } from "./trust";
import { build } from "./build";
import { brain } from "./brain";

/** The stages, in the order of the roadmap. */
export const stages: readonly Stage[] = [
  map,
  maths,
  learning,
  neuralNetworks,
  textToNumbers,
  transformers,
  training,
  assistant,
  answering,
  memory,
  everyday,
  agents,
  trust,
  build,
  brain,
];
