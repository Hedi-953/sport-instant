"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Sur la page d'un match en cours : actualise les données toutes les 30 s, sans recharger la page
export default function LiveRefresh({ live }) {
  const router = useRouter();
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => { if (!document.hidden) router.refresh(); }, 30000);
    return () => clearInterval(id);
  }, [live, router]);
  return null;
}
