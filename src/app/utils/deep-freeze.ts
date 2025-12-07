export function deepFreeze(o: object) {
  Object.values(o).forEach((value) => Object.isFrozen(value) || deepFreeze(value));
  return Object.freeze(o);
}
