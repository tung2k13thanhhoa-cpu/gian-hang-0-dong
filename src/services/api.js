const API_URL = import.meta.env.VITE_API_URL || '';

export async function createGiftSubmission(data) {
  const res = await fetch(`${API_URL}/api/gifts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to submit gift');
  return res.json();
}

export async function loginAdmin(password) {
  const res = await fetch(`${API_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return res.ok;
}

export async function fetchGiftSubmissions(adminPassword) {
  const res = await fetch(`${API_URL}/api/gifts`, {
    headers: { 'x-admin-password': adminPassword },
  });
  if (!res.ok) throw new Error('Unauthorized or server error');
  return res.json();
}

export async function updateThankedStatus(id, thanked, adminPassword) {
  const res = await fetch(`${API_URL}/api/gifts/${id}/thanked`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-password': adminPassword,
    },
    body: JSON.stringify({ thanked }),
  });
  if (!res.ok) throw new Error('Failed to update status');
  return res.json();
}
export async function checkGiftStatus(query) {
  const res = await fetch(
    `${API_URL}/api/gifts/status?q=${encodeURIComponent(query.trim())}`
  );
  if (!res.ok) throw new Error('Failed to check gift status');
  return res.json();
}