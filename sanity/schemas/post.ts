import { defineField, defineType } from "sanity";

export const post = defineType({
  name: "post",
  title: "Blog post",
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
      name: "excerpt",
      type: "text",
      rows: 3,
      validation: (r) => r.max(280),
    }),
    defineField({ name: "coverImage", type: "image", options: { hotspot: true } }),
    defineField({
      name: "body",
      type: "array",
      of: [{ type: "block" }, { type: "image", options: { hotspot: true } }],
      hidden: ({ document }) => Boolean(document?.isExternal),
    }),
    defineField({
      name: "publishedAt",
      type: "datetime",
      validation: (r) => r.required(),
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: "isExternal",
      title: "External post",
      type: "boolean",
      description: "True for posts hosted on Medium/Substack. These link out.",
      initialValue: false,
    }),
    defineField({
      name: "externalUrl",
      type: "url",
      hidden: ({ document }) => !document?.isExternal,
      validation: (r) =>
        r.custom((value, ctx) =>
          ctx.document?.isExternal && !value
            ? "External posts need a URL"
            : true,
        ),
    }),
    defineField({
      name: "externalSource",
      title: "Publication name",
      type: "string",
      description: "e.g. Medium, Substack",
      hidden: ({ document }) => !document?.isExternal,
    }),
  ],
  orderings: [
    {
      title: "Newest first",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "publishedAt", media: "coverImage" },
  },
});
