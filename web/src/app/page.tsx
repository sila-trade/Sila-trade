"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { homeFor, useSession } from "@/lib/auth";

export default function Home() {
  const s = useSession();
  const router = useRouter();
  useEffect(() => {
    if (s !== undefined) router.replace(homeFor(s));
  }, [s, router]);
  return <div className="min-h-screen bg-canvas" />;
}
