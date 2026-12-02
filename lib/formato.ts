export function colones(n: number) {
  const entero = Math.round(n).toString();
  return "₡" + entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}