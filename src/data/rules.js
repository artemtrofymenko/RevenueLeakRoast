export const FIELD_KEYS = [
  "icp",
  "headline",
  "subhead",
  "offer",
  "offerType",
  "price",
  "priceCurrency",
  "priceCadence",
  "cta",
  "proof",
  "objection",
];

export const PRICE_CURRENCY_LABELS = {
  USD: "USD",
  EUR: "EUR",
  GBP: "GBP",
  JPY: "JPY",
  CNY: "CNY",
  AUD: "AUD",
  CAD: "CAD",
  CHF: "CHF",
  HKD: "HKD",
  SGD: "SGD",
};

export const PRICE_CADENCE_LABELS = {
  weekly: "weekly",
  monthly: "monthly",
  quarterly: "quarterly",
  yearly: "yearly",
  "one-time-forever": "one-time / forever",
};

export const DEFAULT_OFFER_TYPE = "saas-subscription";

export const OFFER_TYPE_LABELS = {
  "saas-subscription": "SaaS subscription",
  "one-time-service": "One-time service",
  "agency-sprint": "Agency sprint",
  "course-coaching": "Course / coaching",
  "free-lead-magnet": "Free lead magnet",
  "enterprise-sales-led": "Enterprise / sales-led",
  "local-service": "Local service",
  "ecommerce-product": "Ecommerce product",
  "browser-tool": "Browser tool / extension",
};

export const PRICE_CONTEXTS = {
  "saas-subscription": {
    recurringCaution: 300,
    recurringHigh: 1000,
    recurringEnterprise: 5000,
    recurringCatastrophic: 100000,
    oneTimeHigh: 5000,
    oneTimeCatastrophic: 50000,
  },
  "one-time-service": {
    recurringCaution: 500,
    recurringHigh: 1500,
    recurringEnterprise: 5000,
    recurringCatastrophic: 100000,
    oneTimeHigh: 3000,
    oneTimeCatastrophic: 50000,
  },
  "agency-sprint": {
    recurringCaution: 1500,
    recurringHigh: 5000,
    recurringEnterprise: 15000,
    recurringCatastrophic: 100000,
    oneTimeHigh: 12000,
    oneTimeCatastrophic: 75000,
  },
  "course-coaching": {
    recurringCaution: 250,
    recurringHigh: 1000,
    recurringEnterprise: 3000,
    recurringCatastrophic: 25000,
    oneTimeHigh: 1500,
    oneTimeCatastrophic: 15000,
  },
  "free-lead-magnet": {
    recurringCaution: 50,
    recurringHigh: 200,
    recurringEnterprise: 1000,
    recurringCatastrophic: 10000,
    oneTimeHigh: 500,
    oneTimeCatastrophic: 5000,
    freeFriendly: true,
  },
  "enterprise-sales-led": {
    recurringCaution: 10000,
    recurringHigh: 25000,
    recurringEnterprise: 100000,
    recurringCatastrophic: 1000000,
    oneTimeHigh: 50000,
    oneTimeCatastrophic: 1000000,
    allowsEnterprisePrice: true,
  },
  "local-service": {
    recurringCaution: 250,
    recurringHigh: 750,
    recurringEnterprise: 2500,
    recurringCatastrophic: 10000,
    oneTimeHigh: 750,
    oneTimeCatastrophic: 10000,
  },
  "ecommerce-product": {
    recurringCaution: 100,
    recurringHigh: 250,
    recurringEnterprise: 1000,
    recurringCatastrophic: 5000,
    oneTimeHigh: 250,
    oneTimeCatastrophic: 5000,
  },
  "browser-tool": {
    recurringCaution: 49,
    recurringHigh: 199,
    recurringEnterprise: 1000,
    recurringCatastrophic: 10000,
    oneTimeHigh: 500,
    oneTimeCatastrophic: 5000,
  },
};

export const EUR_EXCHANGE_APPROXIMATION = {
  USD: 0.92,
  EUR: 1,
  GBP: 1.17,
  JPY: 0.006,
  CNY: 0.13,
  AUD: 0.61,
  CAD: 0.68,
  CHF: 1.05,
  HKD: 0.12,
  SGD: 0.69,
};

export const SEVERITY_RANK = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};
