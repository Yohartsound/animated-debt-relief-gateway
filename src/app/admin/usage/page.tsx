import { usageSummary } from "@/lib/ai/usage";
import { getEnv, aiProviderStatus } from "@/lib/env";

export default async function AdminUsagePage() {
  const rows = await usageSummary(7);
  const env = getEnv();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">AI cost & usage</h1>
        <p className="mt-2 text-muted">
          Mode: {aiProviderStatus()}. Budgets are soft controls — not Stripe billing. Billing remains
          disabled.
        </p>
      </div>

      <div className="panel p-4 text-sm">
        <p>Daily token budget: {env.OPENAI_DAILY_TOKEN_BUDGET}</p>
        <p>Daily spend budget (¢): {env.OPENAI_DAILY_SPEND_CENTS}</p>
        <p>Max tokens / request: {env.OPENAI_MAX_TOKENS_PER_REQUEST}</p>
      </div>

      <div className="space-y-2">
        {rows.length === 0 && (
          <p className="text-sm text-muted">No AI usage recorded in the last 7 days (demo mode or idle).</p>
        )}
        {rows.map((r) => (
          <div key={r.purpose} className="panel flex flex-wrap justify-between gap-2 p-3 text-sm">
            <span className="font-medium">{r.purpose}</span>
            <span className="text-muted">
              {r.calls} calls · {r.tokens} tokens · ~{r.cents}¢
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
