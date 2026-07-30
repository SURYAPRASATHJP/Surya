import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  // Singleton - one document only, enforced in the Studio structure.
  fields: [
    defineField({
      name: "ownerName",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "ownerOneLiner",
      title: "One-liner",
      type: "string",
      description: "The single sentence in the hero. Keep it under 90 chars.",
      validation: (r) => r.required().max(120),
    }),
    defineField({
      name: "ownerRole",
      title: "Role",
      type: "string",
      description: "e.g. Full-stack developer & designer",
    }),
    defineField({
      name: "availabilityStatus",
      type: "string",
      options: {
        list: [
          { title: "Open to work", value: "open" },
          { title: "Freelancing", value: "freelancing" },
          { title: "Not available", value: "unavailable" },
        ],
        layout: "radio",
      },
      initialValue: "open",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "currentlyWorkingOn",
      title: "Currently working on",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "bio",
      title: "Bio",
      type: "array",
      of: [{ type: "block" }],
      description: "Long-form bio shown on /about. Also fed into the chatbot.",
    }),
    defineField({
      name: "email",
      type: "string",
      validation: (r) => r.required().email(),
    }),
    defineField({
      name: "phone",
      type: "string",
      description: "Shown on /contact as a tel: link.",
    }),
    defineField({
      name: "location",
      type: "string",
      description: "e.g. San Jose, CA",
    }),
    defineField({ name: "resumeUrl", title: "Resume PDF", type: "file" }),
    defineField({
      name: "socialLinks",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "platform",
              type: "string",
              options: {
                list: ["github", "linkedin", "twitter", "medium", "substack", "other"],
              },
            }),
            defineField({ name: "url", type: "url" }),
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        },
      ],
    }),
    defineField({
      name: "seoDescription",
      title: "Default SEO description",
      type: "text",
      rows: 2,
      validation: (r) => r.max(160),
    }),
    defineField({ name: "ogImage", title: "Default OG image", type: "image" }),
  ],
  preview: {
    prepare: () => ({ title: "Site settings" }),
  },
});
