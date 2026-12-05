export function shippingFor(subtotal) {
  return subtotal >= 50 ? 0 : 5;
}

export function money(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}
