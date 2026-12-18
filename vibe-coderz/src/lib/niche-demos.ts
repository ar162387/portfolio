export const nicheDemos = {
  roofers: { title: "Roofing receptionist", business: "Rowan Roofing", suggestion: "Try asking about a leak after heavy rain, a slipped tile or a quote for a new flat roof." },
  "sky-global-holidays": { title: "Sky Global Holidays Demo", business: "Sky Global Holidays", suggestion: "Ask about a trip in Saudi Arabic or English." },
  "sadia-khan-salon": { title: "Sadia Khan Salon", business: "Sadia Khan Salon", suggestion: "Bridal makeup، party makeup یا hair appointment کے بارے میں بات کیجیے۔" },
  "garage-doors": { title: "Garage door receptionist", business: "Johnny Garage Doors", suggestion: "Try: My roller door is stuck halfway. Can someone come today?" },
  salons: { title: "Salon receptionist", business: "Willow Salon", suggestion: "Ask for a cut and blow-dry, or a first colour consultation." },
  "heating-plumbing": { title: "Heating and plumbing receptionist", business: "Oak Heating and Plumbing", suggestion: "Try: The radiators work, but I've got no hot water." },
} as const;
export type NicheKey = keyof typeof nicheDemos;
export function isNicheKey(value: unknown): value is NicheKey {
  return typeof value === "string" && Object.hasOwn(nicheDemos, value);
}
