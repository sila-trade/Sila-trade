import { describe, expect, it } from "vitest";
import { nameMatch, words } from "../src/screening/match";

// Screening Arab names (audit CR4-001, OD-87): one Gulf name in its usual spellings matches however the article and
// "Abd" are spaced or joined, in either script; a party's two-word name matches a listed chain on its first and last
// words, marked a chain for Sila's reviewer; an Arabic-only name matches a list that has only Latin spellings.

const person = (a: string, b: string) => nameMatch("person", words(a), words(b));
const company = (a: string, b: string) => nameMatch("company", words(a), words(b));

describe("Arab names as the lists and the parties write them", () => {
  it("the article and Abd joined or spaced (CR4-001)", () => {
    expect(person("Khalid Alrashidi", "Khalid Al-Rashidi")).not.toBeNull();
    expect(person("Abdulrahman Yousef", "Abdul Rahman Yousef")).not.toBeNull();
    expect(person("Abd al-Rahman Yousef", "Abdul Rahman Yousef")).not.toBeNull();
    expect(person("Abdul Rahman Saleh", "Abdulrahman Saleh")).not.toBeNull();
    expect(person("Abdullah Saleh", "Abd Allah Saleh")).not.toBeNull();
    expect(person("عبدالرحمن العتيبي", "عبد الرحمن العتيبي")).not.toBeNull();
    expect(company("Alhamra Trading Co", "Al-Hamra Trading Company")).not.toBeNull();
  });

  it("an Arabic-only name against a list with Latin spellings only (OD-87)", () => {
    expect(person("محمد المطيري", "Mohammed Al-Mutairi")).not.toBeNull();
    expect(person("حسين الرشيدي", "Hussein Al Rashidi")).not.toBeNull();
    expect(person("عبدالرحمن القاسم", "Abdulrahman Al-Kassem")).not.toBeNull();
  });

  it("a two-word name against a listed chain: first and last words, marked a chain for the reviewer (OD-87)", () => {
    const m = person("Faisal Al-Mutairi", "Faisal bin Nasser bin Hamad Al-Mutairi");
    expect(m?.chain).toBe(true);
    expect(m?.unmatched.listed).toEqual(["nasser", "hamad"]);
    expect(person("Faisal Al-Otaibi", "Faisal bin Nasser bin Hamad Al-Mutairi")).toBeNull();
  });

  it("still not one name: a different name, or one letter apart in a short word", () => {
    expect(person("Khalid Alrashidi", "Khalil Al-Rashidi")).toBeNull();
    expect(person("Hassan Ali", "Hussein Ali")).toBeNull();
    expect(company("Alhamra Trading Co", "Al-Hilal Trading Company")).toBeNull();
  });
});
