import { C as recaptcha } from "../entry-server.js";
import "react/jsx-runtime";
import "react";
import "react-dom/server";
import "react-router";
let loading = null;
function loadRecaptcha() {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const done = () => window.grecaptcha.ready(() => resolve(window.grecaptcha));
    if (window.grecaptcha?.execute) return done();
    const s = document.createElement("script");
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(recaptcha.siteKey)}`;
    s.async = true;
    s.defer = true;
    s.onload = done;
    s.onerror = () => {
      loading = null;
      reject(new Error("reCAPTCHA failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}
async function recaptchaToken(action) {
  try {
    const g = await loadRecaptcha();
    return await g.execute(recaptcha.siteKey, { action });
  } catch {
    return "";
  }
}
export {
  loadRecaptcha,
  recaptchaToken
};
