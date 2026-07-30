import { defineField, defineType } from "sanity";

/**
 * Supersedes the flat `skill` document. A group is one named bucket of skills
 * ("GenAI & LLMs") rendered as a single block on /about. `skill` is kept
 * registered for the legacy list - see sanity/schemas/skill.ts.
 */
export const skillGroup = defineType({
  name: "skillGroup",
  title: "Skill group",
  type: "document",
  fields: [
    defineField({
      name: "num",
      title: "Number",
      type: "string",
      description: 'Two-digit display index, e.g. "01". Also the sort key.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: "title",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "items",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      validation: (r) => r.required().min(1),
    }),
  ],
  orderings: [
    {
      title: "Number, ascending",
      name: "numAsc",
      by: [{ field: "num", direction: "asc" }],
    },
  ],
  preview: { select: { title: "title", subtitle: "num" } },
});
