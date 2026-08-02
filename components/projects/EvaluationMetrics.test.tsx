import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { EvaluationMetrics } from "./EvaluationMetrics";

afterEach(cleanup);

describe("EvaluationMetrics", () => {
  it("renders nothing on an empty array - the common case, six of seven projects", () => {
    const { container } = render(<EvaluationMetrics metrics={[]} />);

    expect(container.innerHTML).toBe("");
  });

  it("renders no heading and no <dl> for the empty case", () => {
    const { container } = render(<EvaluationMetrics metrics={[]} />);

    expect(container.querySelector("section")).toBeNull();
    expect(container.querySelector("dl")).toBeNull();
  });

  it("renders one row per metric, verbatim, when populated", () => {
    const { container, getByText } = render(
      <EvaluationMetrics
        metrics={[
          { method: "Macro-F1 over 25 job categories", result: "0.99" },
          { method: "Accuracy over 25 job categories", result: "99.5%" },
        ]}
      />,
    );

    expect(container.querySelectorAll("dt")).toHaveLength(2);
    expect(getByText("0.99")).toBeTruthy();
    expect(getByText("99.5%")).toBeTruthy();
  });
});
