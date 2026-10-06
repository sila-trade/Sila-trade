"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { btnLg } from "../ui";
import { ScreenMini } from "./product-shot";
import { Card, CtaBand, PageHero, Section, SitePage, useTx } from "./shell";
import type { SceneId } from "@/lib/scenes";

export type Capability = { icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; title: string; line: string };

/**
 * One kind of user's page: what Sila is for them in a line, a small picture of their main screen, what it does for
 * them (six things, a line each), and the way to start. Every Solutions page has this one shape.
 */
export function SolutionPage({ title, sub, scene, items, action, end }: {
  title: string; sub: string; scene: SceneId; items: Capability[];
  /** the page's button: where it goes and what it says */
  action: { href: string; label: string };
  /** the closing band's title and line */
  end: { title: string; sub: string };
}) {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero title={title} sub={sub}
        actions={<Link href={action.href} className={btnLg.primary}>{action.label}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>}
        visual={<ScreenMini scene={scene} />} />
      <Section tone="white" title={tx("What Sila does for you", "ما تقدّمه لك صلة")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => <Card key={it.title} icon={it.icon} title={it.title}>{it.line}</Card>)}
        </div>
      </Section>
      <CtaBand title={end.title} sub={end.sub} primary={action} />
    </SitePage>
  );
}
