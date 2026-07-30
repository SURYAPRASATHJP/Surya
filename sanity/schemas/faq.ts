import { defineField, defineType } from "sanity";

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({
      name: "question",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "answer",
      type: "text",
      rows: 4,
      validation: (r) => r.required().max(320),
    }),
    defineField({
      name: "order",
      type: "number",
      description: "Display order, low to high.",
      initialValue: 0,
      validation: (r) => r.required(),
    }),
  ],
  orderings: [
    {
      title: "Order, ascending",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: { select: { title: "question", subtitle: "answer" } },
});
