export const PHRASE_BANK = [
  {
    tag: "vague-icp",
    bullet: "Your ICP is too blurry. The buyer cannot tell whether this was written for their stage, budget, or panic.",
    fix: "Name the buyer, the moment they feel the pain, and the expensive thing they are trying to avoid.",
    roast: "The page is trying to sell to everyone, which means it is negotiating with nobody.",
  },
  {
    tag: "missing-price",
    bullet: "The price is invisible, so the buyer cannot anchor value or decide whether this is worth a real click.",
    fix: "Add the price or a tight price range near the CTA, then make the promised outcome feel at least 5x bigger.",
    roast: "A pricing page without a price is just a confidence exercise with a CTA attached.",
  },
  {
    tag: "price-value-mismatch",
    bullet: "The price is asking for enterprise-level belief while the page is still proving entry-level value.",
    fix: "Either lower the recurring ask or put hard proof next to the price: named use case, quantified outcome, and why this is worth the monthly spend.",
    roast: "That price needs a bodyguard made of proof.",
  },
  {
    tag: "catastrophic-price",
    bullet: "The price is in monthly enterprise procurement territory while the page is still making a self-serve claim.",
    fix: "Replace the public self-serve ask with enterprise qualification, or add named ROI, security proof, procurement context, and a sales path.",
    roast: "This is not a price. It is a procurement committee with a button attached.",
  },
  {
    tag: "proof-value-mismatch",
    bullet: "The proof does not match the risk of the price. Activity volume is not enough for a high-ticket buying decision.",
    fix: "Match the price with outcome proof: ROI, named segment, quantified savings, before-after, or contract-level credibility.",
    roast: "The proof is trying to pay rent in a neighborhood it cannot afford.",
  },
  {
    tag: "hostile-tone",
    bullet: "The copy insults the buyer or audience. That creates distrust instead of useful urgency.",
    fix: "Aim the roast at the leak in the offer, not at the person reading the page.",
    roast: "The page is roasting the buyer when it should be roasting the conversion leak.",
  },
  {
    tag: "unclear-price",
    bullet: "The price exists, but it is not easy to parse as an amount the buyer can evaluate.",
    fix: "Use a simple amount, currency, and billing cadence so the buyer can compare value without decoding the pricing line.",
    roast: "This price is dressed as a riddle.",
  },
  {
    tag: "free-price",
    bullet: "Free lowers the buying barrier, but it can also make the offer feel unserious if the upgrade path is missing.",
    fix: "Say what is free, what is paid later, and why the free step is still worth the buyer's time.",
    roast: "Free is not a business model. It is a door.",
  },
  {
    tag: "weak-cta",
    bullet: "The CTA is too soft. It asks for curiosity when the page needs to ask for a decision.",
    fix: "Replace it with a verb that previews the payoff: generate the report, fix the leak, get the teardown.",
    roast: "Learn more is where buying intent goes to take a nap.",
  },
  {
    tag: "no-proof",
    bullet: "The proof is missing, so the page asks the buyer to believe before it reduces risk.",
    fix: "Add one concrete proof point: a number, timeframe, before-after, named niche, or believable usage context.",
    roast: "Your proof is doing decoration work instead of risk-reduction work.",
  },
  {
    tag: "activity-proof",
    bullet: "The proof is an activity metric, not a buyer-risk reducer. Generated volume does not prove business value.",
    fix: "Turn activity into outcome proof: who used it, what changed, how fast, and why the buyer should trust it.",
    roast: "A big usage number is not the same as a buying reason.",
  },
  {
    tag: "missing-objection",
    bullet: "The main objection is not addressed, so the reader has to argue with themselves alone.",
    fix: "Turn the objection into a section title and answer it before the final CTA.",
    roast: "Your buyer has an objection. Your page pretends the buyer forgot it.",
  },
  {
    tag: "generic-headline",
    bullet: "The headline could fit a hundred offers. It does not name the leak, the buyer, or the before-after.",
    fix: "Rewrite the headline as: buyer + painful leak + concrete change after paying.",
    roast: "This headline has the nutritional value of a placeholder.",
  },
  {
    tag: "thin-subhead",
    bullet: "The subhead explains the category, not the buyer's next move. It leaves the page feeling like brochure copy.",
    fix: "Use the subhead to say what the buyer pastes, what they get, and how fast they can act.",
    roast: "The subhead is wearing a nametag that says 'more words'.",
  },
  {
    tag: "thin-offer",
    bullet: "The offer sounds useful, but the buyer cannot tell what changes after they pay.",
    fix: "Spell out the deliverable, the first useful output, and the before-after in one sentence.",
    roast: "The offer waves from across the room instead of walking up and selling.",
  },
  {
    tag: "ai-wrapper-risk",
    bullet: "The AI wrapper smell is strong. The page sells generic generation instead of a specific workflow or opinion.",
    fix: "Name the non-generic edge: the workflow, constraint, dataset, taste, or speed that ChatGPT alone does not give.",
    roast: "This sounds one prompt away from being replaced by the tool it claims to improve.",
  },
  {
    tag: "specific-icp",
    bullet: "The ICP is specific, but the page still needs to echo that buyer's expensive trigger near the CTA.",
    fix: "Repeat the buyer's situation in the CTA block so the final click feels made for them.",
    roast: "Good: this finally knows who it is talking to. Do not dilute it back into 'teams'.",
  },
  {
    tag: "has-price",
    bullet: "The price gives the buyer an anchor. Now the page has to prove the outcome is bigger than the spend.",
    fix: "Put the strongest value proof within one scroll of the price instead of hiding it lower on the page.",
    roast: "The price exists. Now the page has to earn it.",
  },
  {
    tag: "handles-objection",
    bullet: "The objection is named, but it should work harder as a conversion asset, not just a note.",
    fix: "Write the objection as a question, answer it in plain language, then point back to the CTA.",
    roast: "This objection is not a footnote. It is the bouncer at the checkout door.",
  },
  {
    tag: "strong-cta",
    bullet: "The CTA has a pulse, but it still needs a sharper next-step promise.",
    fix: "Add microcopy under the button: what happens next, how long it takes, and what it will not require.",
    roast: "This CTA has a pulse. Give it a cleaner runway.",
  },
  {
    tag: "credible-proof",
    bullet: "The proof helps, but it can reduce more risk if it names the context and result.",
    fix: "Turn the proof into a before-after or short credibility line with a number and timeframe.",
    roast: "The proof is alive. Now give it shoes.",
  },
];

export function selectPhrases(tags, phraseBank = PHRASE_BANK, count = 3) {
  const picked = [];
  const seen = new Set();

  for (const tag of tags) {
    const match = phraseBank.find((phrase) => phrase.tag === tag);
    if (match && !seen.has(match.tag)) {
      picked.push(match);
      seen.add(match.tag);
    }

    if (picked.length === count) {
      return picked;
    }
  }

  for (const phrase of phraseBank) {
    if (!seen.has(phrase.tag)) {
      picked.push(phrase);
      seen.add(phrase.tag);
    }

    if (picked.length === count) {
      return picked;
    }
  }

  return picked;
}
