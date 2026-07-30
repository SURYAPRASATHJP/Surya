import type { SchemaTypeDefinition } from "sanity";

import { capability } from "./capability";
import { certification } from "./certification";
import { faq } from "./faq";
import { post } from "./post";
import { project } from "./project";
import { siteSettings } from "./siteSettings";
import { skill } from "./skill";
import { skillGroup } from "./skillGroup";
import { testimonial } from "./testimonial";
import { timelineEntry } from "./timelineEntry";

export const schemaTypes: SchemaTypeDefinition[] = [
  project,
  post,
  siteSettings,
  testimonial,
  capability,
  skillGroup,
  skill,
  certification,
  timelineEntry,
  faq,
];
