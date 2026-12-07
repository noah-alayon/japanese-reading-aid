export async function api(path, { method = 'GET', body, signal } = {}) {
  const headers = { 'X-Reading-Aide': '1' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch('/api' + path, { method, headers, body: JSON.stringify(body), signal });
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The request failed.');
  return data;
}
