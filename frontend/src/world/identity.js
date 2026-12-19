export function displayName(profile) {
  for (const value of [profile?.username, profile?.nickname]) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}
