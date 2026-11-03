export function safeUrl(value: string, local = false) {
  if (local && /^\/[^/]/.test(value)) return value;
  try {
    const u = new URL(value);
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}
export function phoneNumber(value: string) {
  return value.replace(/[^+\d]/g, "");
}
export function whatsappLink(value: string, bridal = false) {
  return `https://wa.me/${value.replace(/\D/g, "")}?text=${encodeURIComponent(bridal ? "Hello Pink Passion Beauty Parlour, I would like to enquire about bridal services." : "Hello Pink Passion Beauty Parlour, I would like to book an appointment.")}`;
}
export function cleanText(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/g, "")
    .trim();
}

export function safeMapEmbed(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      ["www.google.com", "maps.google.com"].includes(url.hostname) &&
      /^\/maps(?:\/|$)/.test(url.pathname)
      ? url.href
      : "";
  } catch {
    return "";
  }
}
