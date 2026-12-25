export function calculateOrderTotals(items, settings = {}) {
  const freeShippingThreshold = Number(settings.freeShippingThreshold ?? 5000);
  const defaultShippingFee = Number(settings.shippingFee ?? 250);

  let subtotalPkr = 0;

  const normalizedItems = items.map((item) => {
    const unitPrice = Math.max(0, Math.round(Number(item.unitPricePkr)));
    const yards = Math.max(0.5, Number(item.yards));
    const lineTotal = Math.round(unitPrice * yards);
    subtotalPkr += lineTotal;

    return {
      ...item,
      unitPricePkr: unitPrice,
      yards,
      lineTotalPkr: lineTotal,
    };
  });

  const shippingPkr =
    subtotalPkr === 0 || subtotalPkr >= freeShippingThreshold
      ? 0
      : Math.max(0, Math.round(defaultShippingFee));

  const discountPkr = 0;
  const totalPkr = Math.max(0, subtotalPkr + shippingPkr - discountPkr);

  return {
    items: normalizedItems,
    subtotalPkr,
    shippingPkr,
    discountPkr,
    totalPkr,
  };
}