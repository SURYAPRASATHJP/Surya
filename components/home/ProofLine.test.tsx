import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ProofLine } from "./ProofLine";

afterEach(cleanup);

describe("ProofLine", () => {
  it("renders nothing when there are no points", () => {
    const { container } = render(<ProofLine points={[]} />);

    expect(container.innerHTML).toBe("");
  });

  it("renders one dt/dd pair per point when populated", () => {
    const { container, getByText } = render(
      <ProofLine
        points={[
          { value: "7", label: "Projects" },
          { value: "0.99", label: "Macro-F1" },
        ]}
      />,
    );

    expect(container.querySelectorAll("dt")).toHaveLength(2);
    expect(getByText("0.99")).toBeTruthy();
  });
});
