import { isOwner } from "@/lib/session";
import { readStore } from "@/lib/store";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const document = readStore().documents.find(item => item.id === id);
  if (!document || (document.kind === "receipt" && !(await isOwner()))) {
    return new Response("File not found", { status: 404 });
  }

  const safeName = document.name.replace(/[^a-zA-Z0-9_. -]/g, "_");
  return new Response(Buffer.from(document.content, "base64"), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="' + safeName + '"',
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
