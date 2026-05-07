// Duration-based pricing engine
// Discount tiers: 3d→7%, 7d→10%, 15d→12%, 30+d→20%

const DISCOUNT_TIERS = [
  { minDays: 30, discount: 0.20, label: '30+ Days' },
  { minDays: 15, discount: 0.12, label: '15 Days' },
  { minDays: 7,  discount: 0.10, label: '7 Days' },
  { minDays: 3,  discount: 0.07, label: '3 Days' },
];

const getDiscountForDays = (days) => {
  if (days < 3) return 0;

  // Exact tier match
  const tier = DISCOUNT_TIERS.find((t) => days >= t.minDays);
  if (tier) return tier.discount;

  return 0;
};

const DRIVER_FEE_PER_DAY = 1500;

const calculatePricing = (pricePerDay, days, withDriver = false) => {
  if (days < 1 || !pricePerDay) {
    return { subtotal: 0, discount: 0, discountPercent: 0, driverCharge: 0, total: 0, perDay: 0 };
  }

  const subtotal = pricePerDay * days;
  const discountPercent = getDiscountForDays(days);
  const discount = Math.round(subtotal * discountPercent);
  const driverCharge = withDriver ? DRIVER_FEE_PER_DAY * days : 0;
  const total = subtotal - discount + driverCharge;
  const perDay = Math.round(total / days);

  return { subtotal, discount, discountPercent, driverCharge, total, perDay };
};

const PRESET_DURATIONS = [1, 3, 7, 15, 30];

module.exports = {
  DISCOUNT_TIERS,
  PRESET_DURATIONS,
  getDiscountForDays,
  calculatePricing,
};
