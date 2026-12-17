// The receiver must deduplicate by enquiry ID, including on retries after timeouts.
export async function deliverLead(
  id,
  payload,
  { endpoint, token, db, headers },
) {
  if (!endpoint || !token) return;
  try {
    const target = new URL(endpoint);
    if (target.protocol !== "https:" || target.username || target.password)
      throw Error();
    const response = await fetch(target.href, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(4000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
        "Idempotency-Key": id,
      },
      body: JSON.stringify({ id, ...payload }),
    });
    if (!response.ok) throw Error();
    const updated = await fetch(
      db + "/rest/v1/enquiries?id=eq." + encodeURIComponent(id),
      {
        method: "PATCH",
        headers,
        signal: AbortSignal.timeout(2000),
        body: JSON.stringify({ delivered_at: new Date().toISOString() }),
      },
    );
    if (!updated.ok) throw Error();
  } catch {
    // Saved leads stay visible in the undelivered queue. Never log contact details.
    console.error("Check pending enquiry delivery", id);
  }
}
