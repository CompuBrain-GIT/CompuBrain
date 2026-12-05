import { d as defineContent } from "./define-DiDW4MrA.js";
const awsHosting = defineContent({
  slug: "aws-hosting",
  seo: {
    title: "AWS Hosting & Cloud Migration in Ahmedabad | CompuBrain",
    description: "AWS hosting by CompuBrain: set-up, migration and management on EC2, Lightsail, S3, Elastic Beanstalk and Amplify, with pay-as-you-go scaling.",
    primaryKeyword: "AWS hosting services",
    secondaryKeywords: ["AWS migration India", "Amazon EC2 hosting", "AWS Lightsail", "cloud hosting Ahmedabad"],
    intent: "commercial"
  },
  h1: "AWS Hosting & Cloud Migration",
  lede: "AWS hosting set up, migrated and managed by CompuBrain — EC2, Lightsail, S3, Elastic Beanstalk and Amplify — so you scale without running servers yourself.",
  intro: [
    "CompuBrain's AWS hosting service moves websites and applications to Amazon Web Services and keeps them running. We choose the right services, migrate safely, configure security and backups, and manage the environment after launch.",
    "CompuBrain lists AWS among its official partners, alongside Meta, Microsoft, Google and GoDaddy."
  ],
  overview: {
    question: "Why host a website on AWS?",
    answer: "AWS lets a website scale capacity up or down on demand and pay only for what it uses. It offers high availability — services such as EC2 commonly cite 99.99% uptime — global infrastructure, managed databases and storage. It suits sites with variable traffic, applications and businesses planning to grow."
  },
  facts: [
    { label: "Services", values: ["EC2", "Lightsail", "S3", "Elastic Beanstalk", "Amplify"] },
    { label: "Pricing model", values: ["Pay-as-you-go"] },
    { label: "Includes", values: ["Migration", "Security", "Backups", "Monitoring"] }
  ],
  featuresHeading: "AWS hosting services",
  features: [
    { title: "Architecture", text: "The right mix of EC2, Lightsail, S3, Elastic Beanstalk or Amplify for your site and budget." },
    { title: "Migration", text: "Moving files, databases and DNS from shared hosting or other clouds with minimal downtime." },
    { title: "Security", text: "Security groups, SSL, access control and patching." },
    { title: "Backups", text: "Automated snapshots and recovery plans." },
    { title: "Monitoring", text: "Uptime and performance monitoring with alerts." },
    { title: "Cost control", text: "Right-sizing instances so you do not pay for idle capacity." }
  ],
  process: {
    heading: "AWS migration process",
    steps: [
      { title: "Assess", text: "Current hosting, traffic, dependencies and cost." },
      { title: "Design", text: "Target AWS architecture and estimated monthly cost." },
      { title: "Migrate", text: "Staging copy, testing, then DNS cut-over." },
      { title: "Manage", text: "Updates, backups, monitoring and cost reviews." }
    ]
  },
  faqs: [
    { q: "Is AWS more expensive than shared hosting?", a: "It can be for very small sites. For growing or variable-traffic sites, pay-as-you-go pricing and right-sizing often make AWS cost-effective." },
    { q: "Which AWS service will my site use?", a: "Simple sites often fit Lightsail; applications use EC2 or Elastic Beanstalk; static front ends use S3 or Amplify. We recommend after assessment." },
    { q: "Will my site go down during migration?", a: "We migrate to a staging environment first and switch DNS only after testing, keeping downtime minimal." },
    { q: "Do you manage AWS after migration?", a: "Yes — updates, backups, monitoring, security and cost reviews." },
    { q: "Who do I contact about AWS hosting?", a: "Call or WhatsApp the Website Projects line on +91 95121 50000." }
  ],
  related: ["vps-hosting", "dedicated-hosting", "technology-consultancy", "website-maintenance", "domain-hosting-services"]
});
export {
  awsHosting as default
};
