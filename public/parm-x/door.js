// The download. The address of the installer is locked with the password, and is worked out here in the browser.
const form = document.querySelector('.door'), say = form.querySelector('[role=status]'), bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
form.onsubmit = async (e) => {
  e.preventDefault(); const word = form.password.value.trim().toLowerCase(), b = form.querySelector('button'); if (!word) return form.password.focus(); b.disabled = true; say.textContent = 'Checking…';
  const lock = await fetch('latest.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => d.lock, () => null); if (!lock) { b.disabled = false; say.textContent = 'The download isn’t available right now. Try again in a few minutes.'; return; }
  const [salt, iv, text] = lock.split('.').map(bytes);
  try { const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveKey']), key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1e6 }, raw, { name: 'AES-GCM', length: 256 }, false, ['decrypt']), url = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, text)); say.replaceChildren('Your download is starting. If it doesn’t, ', Object.assign(document.createElement('a'), { href: url, textContent: 'press here' }), '.'); location.assign(url); }
  catch { say.textContent = 'That isn’t the password. Check it and try again.'; form.password.select(); } b.disabled = false;
};
