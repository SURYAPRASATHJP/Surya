import { defineField, defineType } from "sanity";

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  fields: [
    defineField({
      name: "quote",
      type: "text",
      rows: 4,
      validation: (r) => r.required().max(500),
    }),
    defineField({
      name: "personName",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({ name: "personRole", title: "Role / company", type: "string" }),
    defineField({
      name: "personAvatar",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "order",
      type: "number",
      description: "Lower numbers appear first.",
      initialValue: 0,
    }),
  ],
  orderings: [
    {
      title: "Display order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "personName", subtitle: "personRole", media: "personAvatar" },
  },
});
