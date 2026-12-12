import { seed } from "@core/seed";
const st = seed("2026-12-07T09:00:00.000Z");
const docs = Object.values(st.docs);
const none = docs.filter((d: any) => !d.number || !String(d.number).trim());
console.log(docs.length, "docs;", none.length, "without number");
for (const d of none.slice(0, 30) as any[]) console.log(d.id, d.type, d.number);
