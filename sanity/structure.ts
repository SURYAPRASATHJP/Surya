import type { StructureResolver } from "sanity/structure";

/**
 * Site settings is a singleton - one document, no list.
 * Everything else is a normal document list.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(
          S.document().schemaType("siteSettings").documentId("siteSettings"),
        ),
      S.divider(),
      S.documentTypeListItem("project").title("Projects"),
      S.documentTypeListItem("post").title("Blog posts"),
      S.divider(),
      S.documentTypeListItem("capability").title("Capabilities"),
      S.documentTypeListItem("skillGroup").title("Skill groups"),
      S.documentTypeListItem("timelineEntry").title("Timeline"),
      S.documentTypeListItem("faq").title("FAQs"),
      S.divider(),
      S.documentTypeListItem("skill").title("Skills (legacy)"),
      S.documentTypeListItem("certification").title("Certifications"),
      S.documentTypeListItem("testimonial").title("Testimonials"),
    ]);
