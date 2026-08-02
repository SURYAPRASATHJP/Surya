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
      name: "proofPoints",
      title: "Proof line",
      type: "array",
      description:
        "The row of numbers under the hero. Four is the design maximum. Every value must be a fact stated somewhere else on the site.",
      validation: (r) => r.max(4),
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "value",
              type: "string",
              description: "e.g. 0.99",
              validation: (r) => r.required(),
            }),
            defineField({
              name: "label",
              type: "string",
              description: "e.g. Macro-F1. Rendered uppercase.",
              validation: (r) => r.required().max(24),
            }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        },
      ],
    }),
    defineField({
      name: "lookingFor",
      title: "What I'm looking for",
      type: "object",
      description:
        "Leave every field empty until the wording is exact - the block is hidden entirely rather than shown with a guess. A wrong work-authorization claim costs more than an absent one.",
      options: { collapsible: true, collapsed: true },
      // The first three are required *within* the object, which Sanity only
      // validates once the object exists. Untouched, the block ships absent;
      // touched, it can't ship half-answered.
      fields: [
        defineField({
          name: "role",
          type: "string",
          description: "e.g. GenAI / ML Engineer",
          validation: (r) => r.required(),
        }),
        defineField({
          name: "location",
          type: "string",
          description: "e.g. Bay Area or remote (US)",
          validation: (r) => r.required(),
        }),
        defineField({
          name: "startDate",
          title: "Earliest start",
          type: "string",
          description:
            "Shown verbatim, not formatted. e.g. May 2026, or Immediately.",
          validation: (r) => r.required(),
        }),
        defineField({
          name: "workAuthorization",
          type: "string",
          description:
            "The owner's exact words, e.g. F-1 STEM OPT, sponsorship needed from 2029.",
        }),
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
