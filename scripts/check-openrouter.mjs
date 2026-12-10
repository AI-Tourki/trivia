// Checks that OPENROUTER_API_KEY works, without spending credits or printing the key.
// Run: npm run check:openrouter  (loads .env.local via node --env-file)
// Not a Vitest test on purpose: tests must never call real APIs.

const key = process.env.OPENROUTER_API_KEY?.trim();

if (!key) {
  console.error("✗ OPENROUTER_API_KEY is missing or empty in .env.local");
  process.exit(1);
}
if (!key.startsWith("sk-or-")) {
  console.warn("⚠ The key doesn't start with sk-or-. Check you pasted the whole OpenRouter key.");
}

try {
  // GET /api/v1/key returns the key's limits and usage; it does not run a model, so it is free.
  const response = await fetch("https://openrouter.ai/api/v1/key", {
    headers: { Authorization: `Bearer ${key}` },
  });

  if (response.status === 401) {
    console.error("✗ OpenRouter rejected the key (401). It may be wrong, deleted or disabled.");
    process.exit(1);
  }
  if (!response.ok) {
    console.error(`✗ OpenRouter answered HTTP ${response.status}. Try again in a minute.`);
    process.exit(1);
  }

  const { data } = await response.json();
  const dollars = (value) => (value == null ? "no limit" : `$${value.toFixed(2)}`);

  console.log("✓ The key works.");
  console.log(`  Spending limit:   ${dollars(data.limit)}${data.limit_reset ? ` (resets ${data.limit_reset})` : ""}`);
  console.log(`  Remaining:        ${dollars(data.limit_remaining)}`);
  console.log(`  Used so far:      $${data.usage.toFixed(2)}`);
  console.log(`  Paid credits yet: ${data.is_free_tier ? "no (free tier)" : "yes"}`);
  if (data.free_model_daily_requests) {
    const free = data.free_model_daily_requests;
    console.log(`  Free-model calls: ${free.remaining} of ${free.limit} left today`);
  }
  if (data.limit == null) {
    console.warn("⚠ No spending limit on this key. Set one at https://openrouter.ai/keys before the game uses it.");
  }
} catch (error) {
  console.error("✗ Couldn't reach OpenRouter (network problem?):", error.message);
  process.exit(1);
}
