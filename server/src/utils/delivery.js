/**
 * Estimates delivery date for a given Indian pincode and product production time.
 * Metro pincodes (11xxxx, 40xxxx, 56xxxx, 60xxxx, 70xxxx, 50xxxx, 41xxxx, 38xxxx)
 * receive faster transit (2-3 days) compared to non-metro (4-6 days).
 */
function estimateDelivery(pincode, productionDays = 1, neededByDate = null) {
  const cleanPin = String(pincode || '').trim();
  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
    return {
      valid: false,
      error: 'Please enter a valid 6-digit Indian pincode.',
    };
  }

  const metroPrefixes = ['11', '40', '41', '50', '56', '60', '70', '38', '12', '20'];
  const prefix = cleanPin.slice(0, 2);
  const isMetro = metroPrefixes.includes(prefix);

  // Remote/North-East/Island prefixes
  const remotePrefixes = ['79', '74', '19', '17'];
  const isRemote = remotePrefixes.includes(prefix);

  const transitDays = isMetro ? 2 : isRemote ? 6 : 4;
  const prodDays = Math.max(0, Number(productionDays) || 1);
  const totalDays = prodDays + transitDays;

  const today = new Date();
  const estimatedDate = new Date(today);
  estimatedDate.setDate(today.getDate() + totalDays);

  const isoDate = estimatedDate.toISOString().split('T')[0];
  const formattedDate = estimatedDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  let canDeliverByNeededDate = null;
  let neededDateFormatted = null;
  if (neededByDate) {
    const target = new Date(neededByDate);
    if (!Number.isNaN(target.getTime())) {
      target.setHours(23, 59, 59, 999);
      canDeliverByNeededDate = estimatedDate <= target;
      neededDateFormatted = target.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  }

  return {
    valid: true,
    pincode: cleanPin,
    zone: isMetro ? 'Metro Express' : isRemote ? 'Extended Zone' : 'Standard National',
    productionDays: prodDays,
    transitDays,
    totalDays,
    estimatedDate: isoDate,
    formattedDate,
    canDeliverByNeededDate,
    neededDateFormatted,
    codAvailable: !isRemote,
  };
}

module.exports = { estimateDelivery };
