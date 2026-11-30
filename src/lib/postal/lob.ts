import { getEnv, postalProviderStatus } from "@/lib/env";
import { id } from "@/lib/ids";

export type LetterAddress = {
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
};

export type PostalSendResult = {
  provider: "lob-test" | "local-sandbox";
  providerRef: string;
  proofUrl?: string;
  status: "sent";
};

/** Local sandbox — never mails. Used when LOB_API_KEY is unset. */
export async function sendLocalSandbox(
  to: LetterAddress,
  html: string,
): Promise<PostalSendResult> {
  const ref = id("ltrlocal");
  console.info(`[postal:local-sandbox] to=${to.name} ${to.street} bytes=${html.length}`);
  return {
    provider: "local-sandbox",
    providerRef: ref,
    proofUrl: `/api/letters/proof/${ref}`,
    status: "sent",
  };
}

/**
 * Lob test_* keys validate and return proofs but do not print/mail.
 * Docs: https://docs.lob.com/ https://help.lob.com/account-management/api-keys
 */
export async function sendViaLob(
  to: LetterAddress,
  html: string,
): Promise<PostalSendResult> {
  const env = getEnv();
  if (postalProviderStatus() === "local-sandbox" || !env.LOB_API_KEY) {
    return sendLocalSandbox(to, html);
  }

  if (!env.LOB_API_KEY.startsWith("test_")) {
    throw new Error(
      "Refusing non-test Lob key. Use a test_ key for sandbox; live mailing is launch-blocked.",
    );
  }

  const auth = Buffer.from(`${env.LOB_API_KEY}:`).toString("base64");
  const body = new URLSearchParams();
  body.set(
    "to[name]",
    to.name,
  );
  body.set("to[address_line1]", to.street);
  body.set("to[address_city]", to.city);
  body.set("to[address_state]", to.state);
  body.set("to[address_zip]", to.zip);
  body.set("from[name]", env.LOB_FROM_NAME);
  body.set("from[address_line1]", env.LOB_FROM_ADDRESS);
  body.set("from[address_city]", env.LOB_FROM_CITY);
  body.set("from[address_state]", env.LOB_FROM_STATE);
  body.set("from[address_zip]", env.LOB_FROM_ZIP);
  body.set("file", html);
  body.set("color", "false");
  body.set("use_type", "operational");
  body.set("description", "AGA Dispute Desk letter (sandbox)");

  const res = await fetch("https://api.lob.com/v1/letters", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Lob letter failed: ${res.status} ${detail.slice(0, 400)}`);
  }

  const json = (await res.json()) as {
    id: string;
    url?: string;
  };

  return {
    provider: "lob-test",
    providerRef: json.id,
    proofUrl: json.url,
    status: "sent",
  };
}
