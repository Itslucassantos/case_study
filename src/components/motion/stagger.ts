/** Extra delay in milliseconds for the n-th item of a list: 0, 150, 300, 450, 600, then 750. */
export function stagger(index: number): number {
  return Math.min(index, 5) * 150;
}
