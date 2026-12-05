import { z } from "zod";
import { docSchema } from "./documents";
export const draftKey = (slug: string) => "tradekit:draft:" + slug;
export function readDraft(slug: string) {
  try {
    const raw = localStorage.getItem(draftKey(slug));
    if (!raw) return;
    return docSchema.safeParse(JSON.parse(raw)).data;
  } catch {
    return;
  }
}
const incoming = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("result"),
    label: z.string().max(300),
    value: z.number().finite().nonnegative().max(1e12),
  }),
  z.object({ type: z.literal("document"), doc: docSchema }),
]);
export type Transfer = z.infer<typeof incoming>;
export function goWith(slug: string, transfer: Transfer) {
  sessionStorage.setItem(
    "tradekit:transfer:" + slug,
    JSON.stringify(incoming.parse(transfer)),
  );
  location.assign("/" + slug + "/");
}
export function take(slug: string) {
  const k = "tradekit:transfer:" + slug;
  try {
    const raw = sessionStorage.getItem(k);
    if (!raw) return;
    sessionStorage.removeItem(k);
    return incoming.safeParse(JSON.parse(raw)).data;
  } catch {
    return;
  }
}
export function deleteDrafts() {
  for (const k of Object.keys(localStorage))
    if (k.startsWith("tradekit:draft:")) localStorage.removeItem(k);
  for (const k of Object.keys(sessionStorage))
    if (k.startsWith("tradekit:transfer:")) sessionStorage.removeItem(k);
}
