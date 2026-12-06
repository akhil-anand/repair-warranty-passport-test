"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { configured, endSession, isOwner, matches, startSession } from "@/lib/session";
import { readStore, updateStore } from "@/lib/store";

function field(form: FormData, key: string, max: number) {
  return String(form.get(key) ?? "").trim().slice(0, max);
}

function validDate(value: string) {
  const date = new Date(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function requireOwner() {
  if (!(await isOwner())) redirect("/owner");
}

function feedback(status: string, id?: string): never {
  if (id) revalidatePath("/passport/" + id);
  revalidatePath("/dashboard");
  redirect("/dashboard?status=" + status + (id ? "#" + id : ""));
}

export async function signIn(form: FormData) {
  if (!configured() || !matches(field(form, "password", 1024), process.env.PASSPORT_OWNER_PASSWORD!)) {
    redirect("/owner?error=1");
  }
  await startSession();
  redirect("/dashboard");
}

export async function signOut() {
  await endSession();
  redirect("/");
}

export async function register(form: FormData) {
  await requireOwner();
  const name = field(form, "name", 100);
  const brand = field(form, "brand", 80);
  const purchased = field(form, "purchased", 10);
  const expires = field(form, "expires", 10);
  if (!name || !brand || !validDate(purchased) || (expires && (!validDate(expires) || expires < purchased))) feedback("invalid");
  const id = randomUUID();
  updateStore(store => store.products.unshift({
    id, name, brand, purchased, expires, model: field(form, "model", 80), serial: field(form, "serial", 100), repairs: [],
  }));
  feedback("registered", id);
}

export async function logRepair(form: FormData) {
  await requireOwner();
  const id = field(form, "product", 36);
  const title = field(form, "title", 120);
  const date = field(form, "date", 10);
  if (!title || !validDate(date) || !readStore().products.some(product => product.id === id)) feedback("invalid");
  updateStore(store => store.products.find(product => product.id === id)!.repairs.unshift({
    id: randomUUID(), date, title, details: field(form, "details", 1500), public: form.get("public") === "on",
  }));
  feedback("repair", id);
}

export async function uploadDocument(form: FormData) {
  await requireOwner();
  const id = field(form, "product", 36);
  const kind = field(form, "kind", 12);
  const file = form.get("file");
  if (!readStore().products.some(product => product.id === id) || (kind !== "manual" && kind !== "receipt")) feedback("invalid");
  if (!(file instanceof File) || file.size < 5 || file.size > 5 * 1024 * 1024) feedback("file", id);
  const content = Buffer.from(await file.arrayBuffer());
  if (content.subarray(0, 5).toString() !== "%PDF-") feedback("file", id);
  updateStore(store => store.documents.unshift({
    id: randomUUID(), product: id, kind, name: file.name.slice(0, 120), content: content.toString("base64"),
  }));
  feedback("uploaded", id);
}
