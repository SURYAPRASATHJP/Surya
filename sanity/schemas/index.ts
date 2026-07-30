import type { SchemaTypeDefinition } from "sanity";

import { certification } from "./certification";
import { post } from "./post";
import { project } from "./project";
import { siteSettings } from "./siteSettings";
import { skill } from "./skill";
import { testimonial } from "./testimonial";
import { timelineEntry } from "./timelineEntry";

export const schemaTypes: SchemaTypeDefinition[] = [
  project,
  post,
  siteSettings,
  testimonial,
  skill,
  certification,
  timelineEntry,
];
