import { cloudflarePorts, makeDeps, makeWaitlistDeps, neonQuery, type Env } from "./deps";
import { handleSubmit } from "./handler";
import { handleWaitlist } from "./waitlist";
import { notFound } from "./respond";
import { chunkyFont, embedScript, handleFormConfig, hostedPage } from "./config";

export default {
  fetch(req: Request, env: Env) {
    const { pathname } = new URL(req.url);
    if (pathname === "/embed.js") return embedScript();
    if (pathname === "/fonts/chunky.woff2") return chunkyFont();
    if (pathname.startsWith("/f/")) return hostedPage(req);
    const q = neonQuery(env);
    const ports = cloudflarePorts(env);
    if (pathname.startsWith("/form/")) return handleFormConfig(req, makeDeps(q, ports), env.SITE_URL);
    if (pathname !== "/waitlist" && pathname !== "/submit") return notFound();
    return pathname === "/waitlist" ? handleWaitlist(req, makeWaitlistDeps(q, ports)) : handleSubmit(req, makeDeps(q, ports));
  },
} satisfies ExportedHandler<Env>;
