export function moveItem<T>(
  items: T[],
  index: number,
  direction: -1 | 1,
): T[] | null {
  const targetIndex = index + direction;

  if (
    index < 0 ||
    index >= items.length ||
    targetIndex < 0 ||
    targetIndex >= items.length
  ) {
    return null;
  }

  const nextItems = [...items];
  const current = nextItems[index];
  const target = nextItems[targetIndex];

  if (current === undefined || target === undefined) {
    return null;
  }

  nextItems[index] = target;
  nextItems[targetIndex] = current;
  return nextItems;
}
