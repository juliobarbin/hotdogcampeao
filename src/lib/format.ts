export function formatPrice(value: number | string) {
  const n = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(n)) return "R$ —";
  return n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
