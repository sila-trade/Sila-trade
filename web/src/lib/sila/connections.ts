import type { Bi } from "../i18n";
import { catalogued } from "./catalogued";


// The sources Sila should be fed by that it can't read yet, each with what it would give and what connecting it takes
// (an agreement with the body that keeps it, or a subscription). What it already reads is on the server's status
// (ops/status.ts); this is the list worked down to make Sila industrial. Kuwait's registers have no public lookup.
// The full list, with who to ask, cost and status: docs/build/DATA-NEEDS.md.

export type Pending = { name: Bi; gives: Bi; needs: Bi };

export const PENDING: Pending[] = [
  { name: catalogued("connections.t1"),
    gives: catalogued("connections.t2"),
    needs: catalogued("connections.t3") },
  { name: catalogued("connections.t4"),
    gives: catalogued("connections.t5"),
    needs: catalogued("connections.t6") },
  { name: catalogued("connections.t7"),
    gives: catalogued("connections.t8"),
    needs: catalogued("connections.t9") },
  { name: catalogued("connections.t10"),
    gives: catalogued("connections.t11"),
    needs: catalogued("connections.t12") },
  { name: catalogued("connections.t13"),
    gives: catalogued("connections.t14"),
    needs: catalogued("connections.t15") },
  { name: catalogued("connections.t16"),
    gives: catalogued("connections.t17"),
    needs: catalogued("connections.t31") },
  { name: catalogued("connections.t18"),
    gives: catalogued("connections.t19"),
    needs: catalogued("connections.t32") },
  { name: catalogued("connections.t33"),
    gives: catalogued("connections.t20"),
    needs: catalogued("connections.t21") },
  { name: catalogued("connections.t34"),
    gives: catalogued("connections.t22"),
    needs: catalogued("connections.t23") },
  { name: catalogued("connections.t24"),
    gives: catalogued("connections.t25"),
    needs: catalogued("connections.t26") },
  { name: catalogued("connections.t27"),
    gives: catalogued("connections.t28"),
    needs: catalogued("connections.t35") },
  { name: catalogued("connections.t29"),
    gives: catalogued("connections.t30"),
    needs: catalogued("connections.t36") },
];
