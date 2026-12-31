// Structured logs, always tagged with the tenant, never with a visitor's full phone number.
export function maskPhone(phone) {
  const d = String(phone || "").replace(/\D/g, "");
  if (d.length < 6) return "***";
  return `+${d.slice(0, Math.max(0, d.length - 10)) || ""}******${d.slice(-4)}`;
}

function write(level, msg, fields) {
  const line = { at: new Date().toISOString(), level, msg, ...fields };
  const out = JSON.stringify(line);
  if (level === "error" || level === "warn") console.error(out);
  else console.log(out);
}

export const log = {
  info: (msg, fields = {}) => write("info", msg, fields),
  warn: (msg, fields = {}) => write("warn", msg, fields),
  error: (msg, fields = {}) => write("error", msg, fields),
};
