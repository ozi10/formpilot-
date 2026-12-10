import { cloudflarePorts, makeDeps, makeWaitlistDeps, neonQuery, type Env } from "./deps";
import { handleSubmit } from "./handler";
import { handleWaitlist } from "./waitlist";
import { notFound } from "./respond";
import { embedScript, handleFormConfig } from "./config";

export default {
  fetch(req: Request, env: Env) {
    const { pathname } = new URL(req.url);
    if (pathname === "/embed.js") return embedScript();
    const q = neonQuery(env);
    const ports = cloudflarePorts(env);
    if (pathname.startsWith("/form/")) return handleFormConfig(req, makeDeps(q, ports));
    if (pathname !== "/waitlist" && pathname !== "/submit") return notFound();
    return pathname === "/waitlist" ? handleWaitlist(req, makeWaitlistDeps(q, ports)) : handleSubmit(req, makeDeps(q, ports));
  },
} satisfies ExportedHandler<Env>;
