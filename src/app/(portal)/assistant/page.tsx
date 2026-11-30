import { AssistantChat } from "@/components/assistant-chat";
import { aiProviderStatus } from "@/lib/env";

export default function AssistantPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Friendly assistant</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Ask about case status and next steps in plain language. This is not legal advice, and
          outcomes are never guaranteed. Provider:{" "}
          {aiProviderStatus() === "demo" ? "demo/rules (not connected)" : "OpenAI"}.
        </p>
      </div>
      <AssistantChat />
    </div>
  );
}
