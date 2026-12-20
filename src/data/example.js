// Fictional copy for a side-by-side walkthrough. The price and source
// evidence stay the same so the effect of editing is visible.
export const invoiceExample = {
  offerType: "saas-subscription",
  icp: "Freelancers with overdue invoices",
  headline: "Get paid faster",
  subhead: "Keep track of unpaid invoices and follow up automatically.",
  offer: "Email reminders for overdue invoices",
  price: "19",
  priceCurrency: "USD",
  priceCadence: "monthly",
  cta: "Get started",
  proof: "Used by 120 freelancers",
  objection: "Will the reminders sound impersonal?",
};

export const invoiceRewrite = {
  ...invoiceExample,
  headline: "Follow up on overdue invoices without chasing every client",
  subhead: "Set a reminder schedule for each invoice so clients get your own message until they pay.",
  offer: "An email workflow with editable reminders that stop when an invoice is paid",
  cta: "Start my trial",
};
