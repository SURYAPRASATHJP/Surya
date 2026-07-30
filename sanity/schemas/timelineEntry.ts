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
      name: "order",
      type: "number",
      description:
        "Sort key, oldest first. Required: the 'Now' and 'Next' entries have " +
        "no real date, so a date-derived sort cannot order the list.",
      initialValue: 0,
      validation: (r) => r.required(),
    }),
    defineField({
      name: "yearLabel",
      title: "Year label",
      type: "string",
      description: `Short display label, e.g. "'26", "Now", "Next".`,
    }),
    defineField({
      name: "startDate",
      type: "date",
      options: { dateFormat: "YYYY-MM" },
      description: "Optional - milestones may only have a year label.",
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
      title: "Oldest first",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "organization" },
  },
});
