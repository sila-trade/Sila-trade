# Sila (صلة)

A Kuwaiti trade-document and customs platform, modelled on a study of CargoX (`research/`).

## Main goal (the north star — read `research/05_NORTH_STAR.md`)
Become **Kuwait's consolidated trade and customs platform** by the ~2030 decision on the MicroClear customs contract: the national trade single window, with customs processing inside it or directly behind it. Grow inward from the edges nobody owns: **documents → data → flow → core**.

1. **Documents:** shipment files with Kuwait's submission checklist, where importers, exporters, forwarders and brokers send their documents **through Sila** (never WhatsApp; e-mail only carries notifications and request links). Free for brokers, covering all modes and origins; brokers still file in MicroClear from Sila's declaration sheet. The platform is `research/07_PLATFORM.md`. Alongside it, **Sila for Customs**: free, zero-integration tools for officers (scan-to-verify QR, check report inside the declaration, shipment look-up, heads-up notices, monthly integrity brief).
2. **Data:** a customs pre-arrival screening and verification pilot. The decision stays in MicroClear.
3. **Flow:** the port community system Kuwait lacks (delivery orders, release, gate appointments), eBL interoperability, banks, corridor plug-ins.
4. **Core:** the national trade single window.

Every product, design and engineering decision should move us toward that goal. The principles:
- give value before asking anyone to change or pay;
- complement incumbent systems until asked to replace them;
- every flow leaves verified data behind;
- government-grade from day one (security, Kuwait hosting, audit, Arabic-first);
- mode- and origin-agnostic;
- partners over enemies.

## Repo map
- `research/`: CargoX study (01–02), target architecture (03), roadmap (04), north star (05), customs product (06), platform structure and workflows (07), evidence notes.
- `web/`: the Next.js prototype (static export, deployed on Render from `platform-frontend`). See `web/AGENTS.md`.
- `brand/`: logo generator (`logo/`) and the Blender pipeline for icons, the crystal logo and the hero sea film (`blender/sila_assets.py`). Render work lives in `brand/renders/` (ignored).

## Design
One light "ice" theme everywhere; never dark screens. Uppercase serif display headings with italic emphasis, frosted glass panels, Blender 3D icons, and the front-on cut-crystal S as the logo.
