import { describe, expect, it } from "vitest";
import { plainAccount } from "@core/kyb";
import { OUT_RANGES } from "@core/paper-number";

// An account number compared as typed (audit 228 KDR-07): one in Arabic digits, or with dots, slashes or a direction mark
// a document puts in it, read as another account and raised a false "paid to another account". Every account is now
// compared as its letters and digits, held over every character a number loses and every digit in Arabic.

const IBAN = "KW81CBKU0000000000001234560101";
const ARABIC = "٠١٢٣٤٥٦٧٨٩";

describe("an account number is the same account however it is written", () => {
  it("whatever separator or direction mark it carries, in Latin or Arabic digits", () => {
    const arabic = IBAN.replace(/\d/g, (d) => ARABIC[+d]);
    expect(plainAccount(arabic)).toBe(IBAN);
    let held = 0;
    for (const [a, z] of OUT_RANGES) for (let c = a; c <= z; c++) {
      const sep = String.fromCodePoint(c), spaced = IBAN.replace(/(.{4})/g, `$1${sep}`);
      expect(plainAccount(spaced), `U+${c.toString(16)}`).toBe(IBAN);
      expect(plainAccount(arabic.replace(/(.{4})/g, `$1${sep}`).toLowerCase())).toBe(IBAN);
      held++;
    }
    expect(held).toBeGreaterThan(20);
    expect(plainAccount("KW81CBKU0000000000001234560102")).not.toBe(IBAN);
  });
});
