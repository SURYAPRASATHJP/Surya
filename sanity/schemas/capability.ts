import { defineField, defineType } from "sanity";

export const capability = defineType({
  name: "capability",
  title: "Capability",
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
      name: "description",
      type: "text",
      rows: 3,
      validation: (r) => r.required().max(320),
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
