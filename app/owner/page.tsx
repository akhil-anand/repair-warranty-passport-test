import { redirect } from "next/navigation";
import { configured, isOwner } from "@/lib/session";
import { demo, demoManual } from "@/lib/store";
import { SignInForm } from "./sign-in-form";
import { WorkspacePreview } from "./workspace-preview";

const previewProducts = [
  {
    name: demo.name, model: demo.model, purchased: demo.purchased, expires: demo.expires,
    documents: [demoManual, { name: "Purchase receipt (private)" }],
    repairs: demo.repairs.map(({ title, date }) => ({ title, date })),
    passport: "/passport/sample",
  },
  {
    name: "Cordless drill", model: "CD-18", purchased: "2023-03-18", expires: "2025-03-18",
    documents: [{ name: "Operating manual (public)" }, { name: "Purchase receipt (private)" }],
    repairs: [
      { title: "Battery replaced", date: "2026-01-14" },
      { title: "Chuck cleaned and adjusted", date: "2024-11-08" },
    ],
  },
];

export default async function OwnerPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isOwner()) redirect("/dashboard");
  const { error } = await searchParams;
  return (
    <main className="shell owner-entry">
      <section className="panel auth" aria-labelledby="owner-title">
        <p className="eyebrow">PRIVATE WORKSPACE</p>
        <h1 id="owner-title" className="visually-hidden">Owner sign-in</h1>
        <p>Register products, generate QR labels, and manage your repairs and documents.</p>
        {configured() ? <SignInForm failed={error === "1"} /> : (
          <details className="owner-setup" open>
            <summary>Set up owner access</summary>
            <ol>
              <li>Run <code>Copy-Item .env.example .env.local</code> in PowerShell if you haven’t created <code>.env.local</code>.</li>
              <li>In <code>.env.local</code>, set <code>PASSPORT_OWNER_PASSWORD</code> to a unique password of at least 16 characters.</li>
              <li>Restart <code>npm.cmd run dev</code> and refresh this page.</li>
            </ol>
          </details>
        )}
      </section>
      <WorkspacePreview products={previewProducts} today={new Date().toISOString().slice(0, 10)} />
    </main>
  );
}
