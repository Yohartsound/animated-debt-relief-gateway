export type LetterTemplate = {
  key: string;
  name: string;
  subject: string;
  render: (vars: LetterVars) => string;
};

export type LetterVars = {
  customerName: string;
  customerStreet: string;
  customerCity: string;
  customerState: string;
  customerZip: string;
  counterpartyName: string;
  accountReference?: string | null;
  amountCents?: number | null;
  caseTitle: string;
  today: string;
};

function money(cents?: number | null): string {
  if (cents == null) return "the reported balance";
  return `$${(cents / 100).toFixed(2)}`;
}

export const LETTER_TEMPLATES: LetterTemplate[] = [
  {
    key: "debt_validation",
    name: "Debt validation request",
    subject: "Request for debt validation",
    render: (v) => `
<p>${v.today}</p>
<p>${v.counterpartyName}</p>
<p>Re: Account ${v.accountReference ?? "(reference pending)"} — ${v.caseTitle}</p>
<p>Dear ${v.counterpartyName},</p>
<p>I am writing regarding the above-referenced account. Please provide validation of the alleged debt pursuant to applicable federal law, including the amount claimed (${money(v.amountCents)}), the original creditor, and documentation supporting your claim to collect.</p>
<p>Until validation is provided, please cease collection activity that is not permitted.</p>
<p>Sincerely,<br/>${v.customerName}<br/>${v.customerStreet}<br/>${v.customerCity}, ${v.customerState} ${v.customerZip}</p>
<p><em>This letter was prepared with AGA Dispute Desk tools. It is not legal advice. Outcomes are not guaranteed.</em></p>
`.trim(),
  },
  {
    key: "cra_dispute",
    name: "Credit reporting dispute",
    subject: "Dispute of inaccurate credit reporting",
    render: (v) => `
<p>${v.today}</p>
<p>${v.counterpartyName}</p>
<p>Re: Dispute — ${v.caseTitle}</p>
<p>Dear ${v.counterpartyName},</p>
<p>I am disputing inaccurate or incomplete information related to account ${v.accountReference ?? "(see attached)"}. Please investigate and correct or delete information that cannot be verified.</p>
<p>Supporting documents are enclosed or available upon request through my dispute file.</p>
<p>Sincerely,<br/>${v.customerName}<br/>${v.customerStreet}<br/>${v.customerCity}, ${v.customerState} ${v.customerZip}</p>
<p><em>Prepared with AGA Dispute Desk. Not legal advice. No guarantee of removal or score change.</em></p>
`.trim(),
  },
];

export function getTemplate(key: string): LetterTemplate {
  const t = LETTER_TEMPLATES.find((x) => x.key === key);
  if (!t) throw new Error(`Unknown letter template: ${key}`);
  return t;
}
