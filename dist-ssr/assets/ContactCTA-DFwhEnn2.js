import { jsxs, jsx } from "react/jsx-runtime";
import { Link } from "react-router";
import { departments, f as waHref, t as telHref, company } from "../entry-server.js";
function ContactCTA({
  title = "Let's make it great.",
  text = "Tell us what you are building. A CompuBrainer will call you back with a plan, not a pitch.",
  department = "website",
  topic
}) {
  const dept = departments.find((d) => d.id === department) ?? departments[0];
  const msg = `Hi CompuBrain, I'd like to discuss ${topic ?? "a project"}.`;
  return /* @__PURE__ */ jsxs("section", { className: "section container", "aria-labelledby": "cta-title", "data-reveal": true, children: [
    /* @__PURE__ */ jsxs("div", { className: "statement", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h2", { id: "cta-title", className: "statement__title", children: title }),
        /* @__PURE__ */ jsx("p", { className: "lead-text", style: { marginTop: 20, color: "var(--text-muted)", maxWidth: "38rem" }, children: text })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "btn-row", children: [
        /* @__PURE__ */ jsx(Link, { className: "btn btn--accent", to: `/contact/?topic=${encodeURIComponent(topic ?? "")}&dept=${dept.id}`, children: "Book a consultation" }),
        /* @__PURE__ */ jsxs("a", { className: "btn btn--ghost", href: waHref(dept.phone, msg), target: "_blank", rel: "noopener noreferrer", children: [
          "WhatsApp ",
          dept.name
        ] }),
        /* @__PURE__ */ jsxs("a", { className: "btn btn--ghost", href: telHref(dept.phone), children: [
          "Call ",
          dept.phone
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "visually-hidden", children: [
      "Or email ",
      company.email,
      "."
    ] })
  ] });
}
export {
  ContactCTA as C
};
