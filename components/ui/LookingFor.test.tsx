import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LookingFor } from "./LookingFor";

afterEach(cleanup);

/**
 * `lookingFor` stays undefined in mock data until the owner supplies real
 * wording (see lib/mock-data.ts). A wrong work-authorization claim on a live
 * portfolio is worse than an absent one, so this must produce literally no
 * DOM - not a hidden section, not an empty <section>.
 */
describe("LookingFor with data undefined", () => {
  it("renders nothing at all", () => {
    const { container } = render(<LookingFor />);

    expect(container.innerHTML).toBe("");
  });

  it("mounts no <section> element", () => {
    const { container } = render(<LookingFor data={undefined} />);

    expect(container.querySelector("section")).toBeNull();
  });
});

describe("LookingFor with every field blank", () => {
  it("still renders nothing, since blank strings are not real facts", () => {
    const { container } = render(
      <LookingFor
        data={{ role: "  ", location: "", startDate: "\t", workAuthorization: "" }}
      />,
    );

    expect(container.innerHTML).toBe("");
  });
});

describe("LookingFor with data supplied", () => {
  it("renders one fact per populated field, skipping absent workAuthorization", () => {
    const { container, getByText } = render(
      <LookingFor
        data={{
          role: "GenAI / ML Engineer",
          location: "San Jose, CA (remote OK)",
          startDate: "May 2026",
        }}
      />,
    );

    expect(container.querySelectorAll("dt")).toHaveLength(3);
    expect(getByText("GenAI / ML Engineer")).toBeTruthy();
  });

  it("includes work authorization when it is present", () => {
    const { container } = render(
      <LookingFor
        data={{
          role: "GenAI / ML Engineer",
          location: "San Jose, CA",
          startDate: "May 2026",
          workAuthorization: "Authorized to work in the US",
        }}
      />,
    );

    expect(container.querySelectorAll("dt")).toHaveLength(4);
  });
});
