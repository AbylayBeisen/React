 const PREFIX = "mentorhub_v1_";

function buildKey(key) {
  return `${PREFIX}${key}`;
}

export function readStorage(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(buildKey(key));
    if (raw === null) {
      return fallbackValue;
    }
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(buildKey(key), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(buildKey(key));
    return true;
  } catch {
    return false;
  }
}