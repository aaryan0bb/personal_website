// Every internal link goes through this, so the site works at "/" and at a preview base like "/aaryangoyal.com".
export const u = (p: string): string =>
  import.meta.env.BASE_URL.replace(/\/$/, "") + "/" + p.replace(/^\//, "");
