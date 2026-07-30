import { defineField, defineType } from "sanity";

export const certification = defineType({
  name: "certification",
  title: "Certification",
  type: "document",
  fields: [
    defineField({
      name: "name",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "issuer",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "dateEarned",
      type: "date",
      options: { dateFormat: "YYYY-MM" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "credentialUrl", type: "url" }),
    defineField({ name: "issuerLogo", type: "image" }),
  ],
  orderings: [
    {
      title: "Most recent first",
      name: "dateDesc",
      by: [{ field: "dateEarned", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "name", subtitle: "issuer", media: "issuerLogo" },
  },
});
