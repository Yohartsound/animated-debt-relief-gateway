import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { DocumentAnalyzer } from "@/components/document-analyzer";
import { DocumentUploader } from "@/components/document-uploader";
import { StatusPill } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { documents } from "@/lib/db/schema";

export default async function DocumentsPage() {
  await ensureBooted();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const db = await getDb();
  const rows = await db
    .select()
    .from(documents)
    .where(eq(documents.userId, user.id))
    .orderBy(desc(documents.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Document center</h1>
        <p className="mt-2 text-muted">
          Files are encrypted at rest and processed by a background job. Downloads are audited.
        </p>
      </div>

      <DocumentUploader />

      {user.emailVerifiedAt ? (
        <DocumentAnalyzer />
      ) : (
        <div className="panel p-4 text-sm text-muted">
          Verify your email to use the free credit-report / collection-notice analyzer.
        </div>
      )}

      <div className="space-y-3">
        {rows.length === 0 && (
          <div className="panel p-6 text-sm text-muted">No documents uploaded yet.</div>
        )}
        {rows.map((doc) => (
          <div key={doc.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold text-charcoal">{doc.originalName}</p>
              <p className="text-sm text-muted">
                {doc.classification ?? "unclassified"} · {(doc.sizeBytes / 1024).toFixed(1)} KB ·{" "}
                {doc.extractionProvider ?? "pending"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusPill
                tone={
                  doc.status === "processed"
                    ? "good"
                    : doc.status === "failed"
                      ? "bad"
                      : "warn"
                }
              >
                {doc.status}
              </StatusPill>
              <a className="text-sm text-green" href={`/api/documents/${doc.id}/download`}>
                Download
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
