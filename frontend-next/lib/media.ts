/** Nomor katalog tampilan: id 4 -> FP-0004 */
export function catalogNo(id: number) {
  return `FP-${String(id).padStart(4, '0')}`;
}
