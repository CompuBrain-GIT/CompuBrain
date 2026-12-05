import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import { Link } from "react-router";
import { company, metrics, q as team, v as values, y as yearlyThemes, r as clientLogos, u as testimonials, partners, g as graph, o as organizationSchema, w as webPageSchema, e as breadcrumbSchema } from "../entry-server.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { R as ResponsiveImage } from "./ResponsiveImage-xnQMnp4k.js";
import { C as ContactCTA } from "./ContactCTA-DFwhEnn2.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react";
import "react-dom/server";
const meta = {
  title: "About CompuBrain: Ahmedabad Tech Consultancy Since 2006",
  description: "CompuBrain Private Limited, founded in 2006 by Bijoy Patel in Ahmedabad: 116 CompuBrainers, 5,300+ clients, 45+ industries, values and how we work.",
  path: "/about/"
};
const approach = [
  { title: "Understand the business", text: "Ideators — our strategists — start with your goals, customers and numbers before any design or code." },
  { title: "Assess what exists", text: "Domains, hosting, website, analytics, ad accounts and social profiles are audited so nothing is rebuilt that should be kept." },
  { title: "Plan in data", text: "Every proposal ties work to measurable outcomes and the dashboards that will track them." },
  { title: "Build in-house", text: "Engineers, designers, writers and photographers sit in the same Ahmedabad teams — no hand-offs to unknown vendors." },
  { title: "Run and improve", text: "Hosting, maintenance, campaigns and support continue after launch, each with its own department line." }
];
const engagement = [
  "All hands on deck — a full 360-degree digital team",
  "Hosting agency — domains, servers and email only",
  "Web design and development projects",
  "Social media marketing retainers",
  "E-marketing and performance campaigns",
  "App and custom software development"
];
function AboutPage() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHeading, { title: "About CompuBrain", large: true, lede: company.motto }),
    /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx("section", { id: "profile", className: "section--tight", "aria-labelledby": "profile-title", children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Company profile" }),
        /* @__PURE__ */ jsxs("div", { className: "prose", children: [
          /* @__PURE__ */ jsxs("h2", { id: "profile-title", className: "section__title", children: [
            "A technology consultancy and digital agency, built in Ahmedabad since ",
            company.foundingYear,
            "."
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "lead-text", children: [
            company.legalName,
            " was founded in ",
            company.foundingYear,
            " by ",
            company.founder,
            ". Today ",
            metrics.team.value,
            " CompuBrainers work from two Ahmedabad offices for ",
            metrics.clients.value,
            " qualified clients across ",
            metrics.industries.value,
            " industries."
          ] }),
          /* @__PURE__ */ jsxs("p", { children: [
            "Our mission is ",
            company.mission.charAt(0).toLowerCase() + company.mission.slice(1),
            " We do that across four kinds of work: technology consultancy; domain keeping and hosting; website design and development; and branding and digital marketing — plus in-house products and dedicated resource hiring."
          ] }),
          /* @__PURE__ */ jsxs("p", { children: [
            "We call ourselves ",
            /* @__PURE__ */ jsx("em", { children: "website architects" }),
            ", not website developers: we design around structure, traffic and analytics, not just code. And we own the infrastructure layer — ",
            metrics.domains.value,
            " domains kept and hosted — so clients have one accountable partner from domain to campaign."
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxs("section", { className: "section--tight", "aria-labelledby": "numbers-title", "data-reveal": true, children: [
        /* @__PURE__ */ jsx("h2", { id: "numbers-title", className: "visually-hidden", children: "CompuBrain in numbers" }),
        /* @__PURE__ */ jsx("dl", { className: "metrics", children: [metrics.clients, metrics.projects, metrics.industries, metrics.years, metrics.websites, metrics.domains, metrics.socialAccounts, metrics.retention].map((m) => /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("dt", { children: m.label }),
          /* @__PURE__ */ jsx("dd", { children: m.value })
        ] }, m.label)) })
      ] }),
      /* @__PURE__ */ jsx("section", { id: "team", className: "section", "aria-labelledby": "team-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Team" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("h2", { id: "team-title", className: "section__title", children: [
            metrics.team.value,
            " CompuBrainers"
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "lead-text", style: { marginTop: 16, maxWidth: "40rem" }, children: [
            "Led by founder ",
            company.founder,
            ". Our strategists are called Ideators; our coders live by “Develop. Code. Develop.”"
          ] }),
          /* @__PURE__ */ jsx("ul", { className: "kv-list", style: { marginTop: 28 }, children: team.map((t) => /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("span", { children: t.label }),
            /* @__PURE__ */ jsx("strong", { children: t.value })
          ] }, t.label)) })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { id: "approach", className: "section--tight", "aria-labelledby": "approach-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "How we work" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: "approach-title", className: "section__title", children: "Difficult will be delivered on time. Impossible may take time, but will be done." }),
          /* @__PURE__ */ jsx("ol", { className: "steps", style: { marginTop: 28 }, children: approach.map((s) => /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("h3", { children: s.title }),
            /* @__PURE__ */ jsx("p", { children: s.text })
          ] }, s.title)) }),
          /* @__PURE__ */ jsx("h3", { style: { fontSize: "var(--fs-h3)", marginTop: 40 }, children: "Ways to work with us" }),
          /* @__PURE__ */ jsx("ul", { className: "tag-list", style: { marginTop: 16 }, children: engagement.map((e) => /* @__PURE__ */ jsx("li", { children: e }, e)) })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { id: "values", className: "section", "aria-labelledby": "values-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Values" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: "values-title", className: "section__title", children: "Six values, drafted by our founder" }),
          /* @__PURE__ */ jsx("ul", { className: "feature-grid", style: { marginTop: 28 }, children: values.map((v) => /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("h3", { children: v.title }),
            /* @__PURE__ */ jsx("p", { children: v.text })
          ] }, v.title)) })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "awards-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Our position" }),
          /* @__PURE__ */ jsx("h2", { id: "awards-title", className: "section__title", style: { marginTop: 12 }, children: "We do not buy awards." }),
          /* @__PURE__ */ jsx("p", { style: { color: "var(--text-muted)", marginTop: 16 }, children: "We decline paid nominations and “negotiable” award packages. Client work is the only credential we put forward." })
        ] }),
        /* @__PURE__ */ jsx("figure", { style: { margin: 0 }, children: /* @__PURE__ */ jsx(
          ResponsiveImage,
          {
            image: "no-awards",
            alt: "CompuBrain statement: a year has passed and, like the last 17 years, we continue our dogma of not buying awards",
            sizes: "(min-width: 1024px) 60vw, 100vw"
          }
        ) })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "themes-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Company history" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: "themes-title", className: "section__title", children: "A two-word theme, every year since 2014" }),
          /* @__PURE__ */ jsx("ol", { className: "timeline", style: { marginTop: 28 }, children: yearlyThemes.map(([y, t]) => /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("span", { className: "mono-label", children: y }),
            t
          ] }, y)) })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { id: "clients", className: "section", "aria-labelledby": "clients-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Client experiences" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: "clients-title", className: "section__title", children: "Patrons and long-running clients" }),
          /* @__PURE__ */ jsx("ul", { className: "tag-list", style: { marginTop: 24 }, children: clientLogos.map((c) => /* @__PURE__ */ jsx("li", { children: c }, c)) }),
          /* @__PURE__ */ jsx("div", { className: "quotes", style: { marginTop: 32 }, children: testimonials.map((t) => /* @__PURE__ */ jsxs("figure", { className: "quote", children: [
            /* @__PURE__ */ jsx("blockquote", { children: /* @__PURE__ */ jsx("p", { children: t.quote }) }),
            /* @__PURE__ */ jsxs("figcaption", { children: [
              /* @__PURE__ */ jsx(ResponsiveImage, { image: t.image, alt: `${t.name}, ${t.role}, ${t.organization}`, sizes: "56px" }),
              /* @__PURE__ */ jsxs("div", { children: [
                t.name,
                /* @__PURE__ */ jsxs("span", { children: [
                  t.role,
                  ", ",
                  t.organization
                ] })
              ] })
            ] })
          ] }, t.name)) }),
          /* @__PURE__ */ jsx("p", { style: { marginTop: 24 }, children: /* @__PURE__ */ jsx(Link, { to: "/industries/", className: "link-arrow", children: "Explore the industries we serve" }) })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "partners-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Official partners" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: "partners-title", className: "section__title", children: "Listed partners" }),
          /* @__PURE__ */ jsx("ul", { className: "client-grid", style: { marginTop: 24 }, children: partners.map((p) => /* @__PURE__ */ jsx("li", { children: p }, p)) })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsx(ContactCTA, { title: "Work with CompuBrain.", topic: "working together", department: "sales" }),
    /* @__PURE__ */ jsx(JsonLd, { data: graph(
      breadcrumbSchema([{ name: "Home", path: "/" }, { name: "About", path: meta.path }]),
      webPageSchema(meta, "AboutPage"),
      organizationSchema()
    ) })
  ] });
}
export {
  AboutPage as default,
  meta
};
