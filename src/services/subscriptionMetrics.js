export function calculateSubscriptionMetrics(subscriptions, watchlistEntries, availabilityMap) {
  const byCurrency = {};
  const ensureCurr = (curr) => {
    if (!byCurrency[curr]) {
      byCurrency[curr] = {
        currency: curr,
        monthlyCents: 0,
        annualCents: 0,
        underutilizedAnnualCents: 0,
        pausedAnnualCents: 0,
      };
    }
    return byCurrency[curr];
  };

  const unwatchedProviderCounts = {};
  (watchlistEntries || [])
    .filter((w) => w.watch_status !== 'completed')
    .forEach((entry) => {
      const offers = availabilityMap?.[entry.media_id]?.offers || [];
      const subPids = offers.filter((o) => o.access_type === 'subscription').map((o) => o.provider_id);
      const combined = new Set([...subPids, ...(entry.providers || [])]);
      combined.forEach((pid) => {
        unwatchedProviderCounts[pid] = (unwatchedProviderCounts[pid] || 0) + 1;
      });
    });

  const underutilizedSubs = [];

  (subscriptions || []).forEach((sub) => {
    const curr = sub.currency || 'USD';
    const bucket = ensureCurr(curr);
    const priceCents = Number(sub.price_cents) || 0;
    const isAnnual = sub.billing_cycle === 'annual';
    const monthlyCents = isAnnual ? Math.round(priceCents / 12) : priceCents;
    const annualCents = isAnnual ? priceCents : priceCents * 12;

    if (sub.status === 'active') {
      bucket.monthlyCents += monthlyCents;
      bucket.annualCents += annualCents;
      const unwatchedCount =
        sub.provider_id && sub.provider_id !== 'custom' ? unwatchedProviderCounts[sub.provider_id] || 0 : 0;
      if (unwatchedCount === 0) {
        bucket.underutilizedAnnualCents += annualCents;
        underutilizedSubs.push(sub);
      }
    } else if (sub.status === 'paused' || sub.status === 'canceled') {
      bucket.pausedAnnualCents += annualCents;
    }
  });

  const list = Object.values(byCurrency);
  const primary = list[0] || ensureCurr('USD');
  return { list, primary, underutilizedSubs };
}
