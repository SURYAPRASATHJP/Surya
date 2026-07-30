import { defineField, defineType } from "sanity";

export const timelineEntry = defineType({
  name: "timelineEntry",
  title: "Timeline entry",
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      description: "Job title, degree, or milestone name.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "organization",
      type: "string",
      description: "Company, school, or organisation.",
    }),
    defineField({
      name: "type",
      type: "string",
      options: {
        list: [
          { title: "Job", value: "job" },
          { title: "Education", value: "education" },
          { title: "Milestone", value: "milestone" },
        ],
        layout: "radio",
      },
      initialValue: "job",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "startDate",
      type: "date",
      options: { dateFormat: "YYYY-MM" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "endDate",
      type: "date",
      options: { dateFormat: "YYYY-MM" },
      description: "Leave empty if this is current.",
    }),
    defineField({ name: "description", type: "text", rows: 4 }),
  ],
  orderings: [
    {
      title: "Most recent first",
      name: "startDesc",
      by: [{ field: "startDate", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "organization" },
  },
});
