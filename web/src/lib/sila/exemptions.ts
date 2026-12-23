import type { Bi } from "../i18n";
import type { DutyBasis } from "./types";
import { type Cite, cite } from "./law";
import { catalogued } from "./catalogued";
import { msg, renderBi, fragment } from "./msg";


/**
 * What a shipment may be exempt from duty on, beside what the tariff exempts and the GCC and Arab origins: who decides it
 * (always that body, which tells customs; Sila records its decision with its reference), what its reference is, and the
 * law (GCC Common Customs Law, Section VIII; its Rules of Implementation, Chapter V for charities), cited through the
 * corpus (audit LKW-003). `row`: the declaration sheet's line for it.
 */
export const DUTY_BASIS: Record<DutyBasis, { name: Bi; row: Bi; body: Bi; ref: Bi; law: Cite[]; hint: Bi }> = {
  industry: { name: catalogued("exemptions.t1"), row: catalogued("exemptions.t2"),
    body: catalogued("exemptions.t3"), ref: catalogued("exemptions.t4"),
    law: cite("gcc-industrial-regulation", "17.1"),
    hint: catalogued("exemptions.t5") },
  investment: { name: catalogued("exemptions.t6"), row: catalogued("exemptions.t7"),
    body: catalogued("exemptions.t8"), ref: catalogued("exemptions.t9"),
    law: [...cite("kw-law-116-2013"), ...cite("kdipa-388-2024")],
    hint: catalogued("exemptions.t10") },
  military: { name: catalogued("exemptions.t11"), row: catalogued("exemptions.t12"),
    body: catalogued("exemptions.t13"), ref: catalogued("exemptions.t14"),
    law: cite("gcc-ccl", "102"),
    hint: catalogued("exemptions.t28") },
  diplomatic: { name: catalogued("exemptions.t15"), row: catalogued("exemptions.t16"),
    body: catalogued("exemptions.t17"), ref: catalogued("exemptions.t18"),
    law: cite("gcc-ccl", "99", "100", "101"),
    hint: catalogued("exemptions.t19") },
  charity: { name: catalogued("exemptions.t29"), row: catalogued("exemptions.t30"),
    body: catalogued("exemptions.t20"), ref: catalogued("exemptions.t18"),
    law: cite("gcc-ccl", "104", "R22", "R23", "R24", "R25"),
    hint: catalogued("exemptions.t21") },
  // the National Fund for SMEs' certificate naming the goods (MOCI Decision 45/2020's regulation, Art. 11; Customs
  // Instruction 41/2021, read from its scan in round 2: C297)
  sme: { name: catalogued("exemptions.sme.name"), row: catalogued("exemptions.sme.row"),
    body: catalogued("exemptions.sme.body"), ref: catalogued("exemptions.sme.ref"),
    law: cite("kgac-instr-41-2021"),
    hint: catalogued("exemptions.sme.hint") },
  returned: { name: catalogued("exemptions.t22"), row: catalogued("exemptions.t23"),
    body: fragment(msg("exemptions.n1", { d: { docType: "EXPORTDECL" } })), ref: renderBi(msg("exemptions.n2", { d: { docType: "EXPORTDECL" } })),
    law: cite("gcc-ccl", "105.1", "105.2"),
    hint: catalogued("exemptions.t24") },
  repaired: { name: catalogued("exemptions.t25"), row: catalogued("exemptions.t26"),
    body: fragment(msg("exemptions.n1", { d: { docType: "EXPORTDECL" } })), ref: renderBi(msg("exemptions.n2", { d: { docType: "EXPORTDECL" } })),
    law: cite("gcc-ccl", "105.3"),
    hint: catalogued("exemptions.t27") },
};
/** A basis's name inside a sentence ("the military exemption", "goods returned"); one led by a body's initials stays. */
export const inSentence = (x: string) => (/^[A-Z]{2,}/.test(x) ? x : `${x.charAt(0).toLowerCase()}${x.slice(1)}`);
/** The bases that read an export declaration: its day is the export's, before the file. */
export const RETURNED: DutyBasis[] = ["returned", "repaired"];
