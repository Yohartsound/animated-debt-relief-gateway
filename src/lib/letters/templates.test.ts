import { describe, expect, it } from "vitest";
import { getTemplate } from "./templates";

describe("letter templates", () => {
  it("renders validation letter without guarantees of removal", () => {
    const html = getTemplate("debt_validation").render({
      customerName: "Jordan Lee",
      customerStreet: "1 Main",
      customerCity: "Springfield",
      customerState: "IL",
      customerZip: "62704",
      counterpartyName: "Acme",
      accountReference: "ACM-1",
      amountCents: 10000,
      caseTitle: "Demo",
      today: "March 1, 2026",
    });
    expect(html).toContain("Jordan Lee");
    expect(html.toLowerCase()).toContain("not legal advice");
    expect(html.toLowerCase()).not.toContain("guaranteed removal");
  });
});
