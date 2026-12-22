// Ticket price calculator for variant 5 (Event Ticketing).
// This is a pure function: it does not read files, the request or the console.

function round2(number) {
  return Math.round(number * 100) / 100;
}

function calculate(input) {
  const basePrice = input.basePrice;
  const quantity = input.quantity;
  const buyerType = input.buyerType;
  const daysBefore = input.daysBefore;

  // 1. Find the discounts
  const discounts = [];

  if (buyerType === 'student') {
    discounts.push({ name: 'Student', percent: 20 });
  }
  if (buyerType === 'senior') {
    discounts.push({ name: 'Senior', percent: 30 });
  }
  if (daysBefore >= 30) {
    discounts.push({ name: 'Early bird', percent: 15 });
  }
  if (quantity >= 10) {
    discounts.push({ name: 'Group of 10+', percent: 10 });
  }

  // 2. Apply the discounts one after another
  let pricePerTicket = basePrice;
  let multiplier = 1;
  for (const d of discounts) {
    pricePerTicket = pricePerTicket * (1 - d.percent / 100);
    multiplier = multiplier * (1 - d.percent / 100);
  }

  // 3. Subtotal, service fee 5%, total
  const subtotal = pricePerTicket * quantity;
  const serviceFee = subtotal * 0.05;
  const total = subtotal + serviceFee;

  // 4. Category by the total discount
  const totalDiscountPercent = round2((1 - multiplier) * 100);
  let category = 'small';
  if (totalDiscountPercent === 0) {
    category = 'none';
  } else if (totalDiscountPercent >= 30) {
    category = 'big';
  }

  // Rounding only here, for the values we return
  return {
    discounts: discounts,
    totalDiscountPercent: totalDiscountPercent,
    category: category, // none, small or big
    pricePerTicket: round2(pricePerTicket),
    subtotal: round2(subtotal),
    serviceFee: round2(serviceFee),
    total: round2(total),
  };
}

module.exports = { calculate };
