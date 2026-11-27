const URL_ = process.env.GAS_URL!;
const SECRET = process.env.GAS_SECRET!;

export async function gasGet(params: Record<string, string>) {
  const u = new URL(URL_);
  Object.entries({ ...params, secret: SECRET }).forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u, { cache: "no-store" });
  return r.json();
}

export async function gasPost(body: Record<string, unknown>) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...body, secret: SECRET }),
    cache: "no-store",
  });
  return r.json();
}
