"use client";
import { PageHeader } from "@/components/ui";
import { useSay } from "@/components/sila/bits";
import { SilaTeamCard } from "@/components/sila/sila-team";
import { useMe } from "@/lib/sila/me";
import { SILA_TEAM_UI } from "@/lib/sila/admin-ui";

/** Sila's own seats and what each may do (components/sila/sila-team.tsx). */
export default function SilaTeam() {
  const me = useMe();
  const say = useSay();
  if (!me) return null;
  return (
    <>
      <PageHeader title={say(SILA_TEAM_UI.title)} />
      <div className="max-w-3xl"><SilaTeamCard me={me} titled={false} /></div>
    </>
  );
}
