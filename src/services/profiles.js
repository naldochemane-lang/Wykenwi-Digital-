export function hashPin(pin) {
  let hash = 0;
  for (let i = 0; i < pin.length; i += 1) hash = (hash * 31 + pin.charCodeAt(i)) >>> 0;
  return hash.toString(16);
}
