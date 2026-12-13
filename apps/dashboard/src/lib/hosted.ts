/** The public link to a form's stand-alone page. It lives on the app's own address, so it is short and on our brand. */
export const hostedUrl = (accessKey: string) => {
  const base = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787";
  return `${base.replace(/\/$/, "")}/f/${accessKey}`;
};
