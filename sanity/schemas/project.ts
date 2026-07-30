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
