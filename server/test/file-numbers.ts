// The file numbers the whole-number guards read (file-number-whole.test.ts, and its SQL in file-number-whole-sql.test.ts).

/** the numbers a file may have beside this one: longer at either end, and one digit off */
export const neighbours = (id: string) => {
  const [head, n] = [id.slice(0, id.lastIndexOf("-") + 1), id.slice(id.lastIndexOf("-") + 1)];
  return [...Array.from({ length: 10 }, (_, k) => [`${head}${n}${k}`, `${head}${k}${n}`, `${head}${n}${k}${k}`]).flat(), `${head}${Number(n) + 1}`.padEnd(id.length, "0"), `${id}0000`];
};
/** a text naming the number, as notices, titles and e-mails write it: alone, at either end, in the middle, with marks */
export const naming = (id: string) => [id, `Invoice received · ${id}`, `${id} is ready`, `Gulf Horizon wrote on ${id}: the packing list`, `(${id})`, `${id}.`, `${id},`, `file ${id}-B`];
export const linking = (id: string) => [`/trade/shipment/?id=${id}`, `/trade/shipment/?id=${id}&tab=documents`, `/customs/file/?tab=x&id=${id}`, `/trade/shipment/?id=${id}#history`];
export const IDS = ["SF-26-1", "SF-26-10", "SF-26-01012", "SF-26-10000", "SF-26-12345", "SF-26-99999", "SF-26-100003"];

