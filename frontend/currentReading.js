let analysis;
const storageKey = 'jra-current-reading';

export function rememberReading(reading) {
  analysis = reading;
  const { title, text } = reading;
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ title, text }));
  } catch {
    // The active tab can still display the analysis when storage is blocked.
  }
}

export function currentAnalysis() {
  return analysis;
}

export function recoverReading() {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey));
  } catch {
    return null;
  }
}
