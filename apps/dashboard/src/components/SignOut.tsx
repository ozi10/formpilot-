"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function SignOut() {
  const router = useRouter();
  return (
    <button onClick={async () => { await authClient.signOut(); router.push("/login"); router.refresh(); }}
      className="flex h-8 w-full items-center gap-2 rounded-lg px-2 text-[13px] text-ink-2 transition-colors duration-150 [@media(hover:hover)]:hover:bg-raised [@media(hover:hover)]:hover:text-ink">
      <LogOut size={15} strokeWidth={1.5} />Sign out
    </button>
  );
}
