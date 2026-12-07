function validateProfile(body) {
  if (!body || typeof body !== "object") return { error: "Complete the profile fields." };
  const { fullName, email, currentPassword, newPassword = "" } = body;
  if (typeof fullName !== "string" || fullName.trim().length < 2 || fullName.trim().length > 100) return { error: "Enter a name between 2 and 100 characters." };
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return { error: "Enter a valid email." };
  if (typeof currentPassword !== "string" || !currentPassword) return { error: "Enter your current password." };
  if (typeof newPassword !== "string" || (newPassword && (newPassword.length < 8 || Buffer.byteLength(newPassword) > 72))) return { error: "New password must be at least 8 characters and at most 72 bytes." };
  return { fullName: fullName.trim(), email: email.trim().toLowerCase(), currentPassword, newPassword };
}
module.exports = { validateProfile };
