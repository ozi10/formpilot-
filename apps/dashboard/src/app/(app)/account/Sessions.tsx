import { Btn } from "@/components/ui";
import { describeAgent } from "@/lib/agent";
import { revokeOtherSessions, revokeSession } from "./actions";

export interface SessionRow { id: string; userAgent: string | null; ipAddress: string | null; createdAt: Date }

const when = (d: Date) => new Date(d).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

export function Sessions({ rows, currentId }: { rows: SessionRow[]; currentId: string }) {
  const others = rows.filter((r) => r.id !== currentId).length;
  return (
    <div className="space-y-4">
      <ul className="divide-y-2 divide-ink/10 rounded-2xl sticker bg-white">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <p className="truncate font-semibold">{describeAgent(r.userAgent)}{r.id === currentId && <span className="ml-2 rounded-md bg-mint px-2 py-0.5 align-middle text-[12px] font-bold">This device</span>}</p>
              <p className="text-[13px] text-ink-3">Signed in {when(r.createdAt)}{r.ipAddress ? ` · ${r.ipAddress}` : ""}</p>
            </div>
            {r.id !== currentId && <form action={revokeSession.bind(null, r.id)}><Btn type="submit" variant="ghost" size="sm">Sign out</Btn></form>}
          </li>
        ))}
      </ul>
      {others > 0 && <form action={revokeOtherSessions}><Btn type="submit" variant="ghost">{`Sign out ${others} other ${others === 1 ? "device" : "devices"}`}</Btn></form>}
    </div>
  );
}
