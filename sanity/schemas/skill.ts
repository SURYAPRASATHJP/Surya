import { defineField, defineType } from "sanity";

export const skill = defineType({
  name: "skill",
  title: "Skill",
  type: "document",
  fields: [
    defineField({
      name: "name",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      options: {
        list: [
          { title: "Languages", value: "languages" },
          { title: "Frameworks", value: "frameworks" },
          { title: "Tools", value: "tools" },
          { title: "Design", value: "design" },
          { title: "Other", value: "other" },
        ],
      },
      initialValue: "languages",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "proficiencyLevel",
      title: "Proficiency",
      type: "number",
      description: "1-5.",
      validation: (r) => r.required().min(1).max(5),
      initialValue: 3,
    }),
    defineField({
      name: "order",
      type: "number",
      initialValue: 0,
    }),
  ],
  orderings: [
    {
      title: "Category then order",
      name: "categoryOrder",
      by: [
        { field: "category", direction: "asc" },
        { field: "order", direction: "asc" },
      ],
    },
  ],
  preview: { select: { title: "name", subtitle: "category" } },
});
