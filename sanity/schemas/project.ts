import { defineField, defineType } from "sanity";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "description",
      title: "Short description",
      type: "text",
      rows: 4,
      description: "One to three sentences. Shown on project cards.",
      validation: (r) => r.required().max(420),
    }),
    defineField({
      name: "detailedDescription",
      title: "Detailed description",
      type: "array",
      of: [{ type: "block" }],
      description: "Full write-up shown on the project detail page.",
    }),
    defineField({
      name: "outcome",
      title: "Outcome",
      type: "text",
      rows: 2,
      description:
        "One line on what shipped or what changed. The Result block on the detail page.",
      validation: (r) => r.max(240),
    }),
    defineField({
      name: "evaluationMetrics",
      title: "Evaluation metrics",
      type: "array",
      description:
        "Measured results only. A number here must already appear in this project's own description - never rounded, never estimated. Work in progress gets none.",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "method",
              type: "string",
              description: "What was measured, e.g. Macro-F1 over 25 categories",
              validation: (r) => r.required(),
            }),
            defineField({
              name: "result",
              type: "string",
              description: "The value as the description states it, e.g. 0.99",
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: "result", subtitle: "method" } },
        },
      ],
    }),
    defineField({
      name: "lessonsLearned",
      title: "What I'd do differently",
      type: "text",
      rows: 4,
      description:
        "Owner-authored. Hidden entirely when empty - better absent than generic.",
    }),
    defineField({
      name: "techStack",
      title: "Tech stack",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    }),
    defineField({
      name: "category",
      type: "string",
      options: {
        list: [
          { title: "Web", value: "web" },
          { title: "Design", value: "design" },
          { title: "Writing", value: "writing" },
          { title: "AI / ML", value: "ai" },
          { title: "Tooling", value: "tooling" },
          { title: "Other", value: "other" },
        ],
        layout: "radio",
      },
      initialValue: "web",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "screenshots",
      type: "array",
      of: [{ type: "image", options: { hotspot: true } }],
    }),
    defineField({ name: "liveUrl", title: "Live demo URL", type: "url" }),
    defineField({ name: "githubUrl", title: "GitHub URL", type: "url" }),
    defineField({
      name: "rating",
      title: "Rating",
      type: "number",
      description: "1-10. Drives the default 'top rated' sort on /projects.",
      validation: (r) => r.min(1).max(10),
      initialValue: 5,
    }),
    defineField({
      name: "isFeatured",
      title: "Featured on homepage",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "isWIP",
      title: "Work in progress",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "isAutoImported",
      title: "Auto-imported from GitHub",
      type: "boolean",
      readOnly: true,
      initialValue: false,
    }),
    defineField({ name: "publishedAt", type: "datetime" }),
  ],
  orderings: [
    {
      title: "Rating, high to low",
      name: "ratingDesc",
      by: [{ field: "rating", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "category", media: "screenshots.0" },
  },
});
