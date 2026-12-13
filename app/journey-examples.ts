import type { Locale } from "@/lib/locale";

export const journeyExamples = [
  {
    slug: "joint-inheritance" as const,
    title: "উত্তরাধিকার সূত্রে নামজারি",
    question: "মায়ের জমিতে আমাদের সবার নাম তুলতে চাই।",
    followUp: "জমি কোথায়? ওয়ারিশ সনদ আছে? সবার নাম একই খতিয়ানে তুলবেন?",
    result: "ওয়ারিশ সনদ ও বর্তমান খতিয়ান গুছিয়ে যৌথ নামজারির সরকারি নির্দেশিকা দেখুন।",
    routeName: "যৌথ খতিয়ানে নামজারি",
    category: "উত্তরাধিকার",
    demo: {
      option: "নামজারি করব কীভাবে?",
      reply: "নবশাল উপজেলায়। ওয়ারিশ সনদ আছে, যৌথ খতিয়ান চাই।",
      checklist: ["ওয়ারিশ সনদ", "বর্তমান খতিয়ান", "মৌজা ও দাগ নম্বর মিলিয়ে দেখা"],
      nextStep: "ওয়ারিশদের নাম বর্তমান কাগজের সঙ্গে মিলিয়ে যৌথ নামজারির নির্দেশিকা দেখুন।",
      officialLink: { name: "সরকারি ই-নামজারি নির্দেশিকা", href: "https://mutation.land.gov.bd/nirdeshika" },
    },
  },
  {
    slug: "certified-khatian" as const,
    title: "খতিয়ানের সার্টিফায়েড কপি",
    question: "আমার জমির খতিয়ানের কপি কোথায় পাব?",
    followUp: "জেলা, উপজেলা ও মৌজা কোনটি? জরিপের ধরন ও খতিয়ান নম্বর জানা আছে?",
    result: "মৌজা, জরিপ ও খতিয়ান নম্বর মিলিয়ে সরকারি রেকর্ড সেবায় কপি চাওয়ার পথ দেখুন।",
    routeName: "খতিয়ান ও সার্টিফায়েড কপি",
    category: "রেকর্ড ও ম্যাপ",
    demo: {
      option: "খতিয়ান কোথায় পাব?",
      reply: "নবশাল উপজেলার কাশিবন মৌজায়। জরিপের ধরন ও খতিয়ান নম্বর পুরোনো কাগজে আছে।",
      checklist: ["জেলা, উপজেলা ও মৌজার নাম", "জরিপের ধরন", "খতিয়ান নম্বর মিলিয়ে দেখা"],
      nextStep: "মৌজা ও জরিপ মিলিয়ে সরকারি রেকর্ড সেবায় সার্টিফায়েড কপির পথ দেখুন।",
      officialLink: { name: "সরকারি ভূমি রেকর্ড ও ম্যাপ", href: "https://dlrms.land.gov.bd/" },
    },
  },
  {
    slug: "tax-receipt" as const,
    title: "ভূমি উন্নয়ন কর ও দাখিলা",
    question: "ভূমি কর দিয়েছি। দাখিলা কোথায় পাব?",
    followUp: "কোন হোল্ডিং ও অর্থবছরের দাখিলা খুঁজছেন? পরিশোধের রেফারেন্স আছে?",
    result: "হোল্ডিং ও পরিশোধের তথ্য মিলিয়ে সরকারি কর পোর্টালে দাখিলার পথ দেখুন।",
    routeName: "ভূমি উন্নয়ন কর ও দাখিলা",
    category: "ভূমি কর",
    demo: {
      option: "দাখিলা কীভাবে পাব?",
      reply: "নবশাল উপজেলার হোল্ডিং। অর্থবছর ও পরিশোধের রেফারেন্স লেখা আছে।",
      checklist: ["হোল্ডিং নম্বর", "পরিশোধের অর্থবছর", "পরিশোধের রেফারেন্স মিলিয়ে দেখা"],
      nextStep: "হোল্ডিং ও পরিশোধের তথ্য মিলিয়ে সরকারি কর পোর্টালে দাখিলা দেখুন।",
      officialLink: { name: "সরকারি ভূমি উন্নয়ন কর পোর্টাল", href: "https://portal.ldtax.gov.bd/" },
    },
  },
];

type JourneyExample = (typeof journeyExamples)[number];
export type JourneySlug = JourneyExample["slug"];

const englishExamples = {
  "joint-inheritance": {
    title: "Mutation after inheritance",
    question: "I want to add all our names to the record for my mother’s land.",
    followUp: "Where is the land? Do you have an heir certificate? Should all the names appear on the same khatian?",
    result: "Gather the heir certificate and current khatian, then check the official guide to joint mutation.",
    routeName: "Mutation into a joint khatian",
    category: "Inheritance",
    demo: {
      option: "How do I apply for mutation?",
      reply: "It’s in Nabashal Upazila. We have the heir certificate and want a joint khatian.",
      checklist: ["Heir certificate", "Current khatian", "Check the mouza and plot numbers"],
      nextStep: "Check the heirs’ names against the current papers, then read the official guide to joint mutation.",
      officialName: "Official e-mutation guide",
    },
  },
  "certified-khatian": {
    title: "Certified copy of a khatian",
    question: "Where can I get a copy of my land’s khatian?",
    followUp: "Which district, upazila, and mouza? Do you know the survey type and khatian number?",
    result: "Check the mouza, survey, and khatian number, then use the government records service to find how to request a copy.",
    routeName: "Khatian and certified copies",
    category: "Records and maps",
    demo: {
      option: "Where can I get a khatian?",
      reply: "It’s in Kashibon Mouza, Nabashal Upazila. The old papers have the survey type and khatian number.",
      checklist: ["District, upazila, and mouza", "Survey type", "Check the khatian number"],
      nextStep: "Confirm the mouza and survey, then find the certified copy process through the government records service.",
      officialName: "Government Land Records and Maps",
    },
  },
  "tax-receipt": {
    title: "Land development tax and receipts",
    question: "I paid my land tax. Where can I get the receipt?",
    followUp: "Which holding and financial year is the receipt for? Do you have a payment reference?",
    result: "Check the holding and payment details, then use the government tax portal to find the dakhila receipt.",
    routeName: "Land development tax and receipts",
    category: "Land tax",
    demo: {
      option: "How do I get my tax receipt?",
      reply: "The holding is in Nabashal Upazila. I have the financial year and payment reference.",
      checklist: ["Holding number", "Financial year of payment", "Check the payment reference"],
      nextStep: "Confirm the holding and payment details, then find the dakhila receipt on the government tax portal.",
      officialName: "Government Land Development Tax Portal",
    },
  },
} satisfies Record<JourneyExample["slug"], Omit<JourneyExample, "slug" | "demo"> & {
  demo: Omit<JourneyExample["demo"], "officialLink"> & { officialName: string };
}>;

export function getJourneyExamples(locale: Locale) {
  if (locale === "bn") return journeyExamples;

  return journeyExamples.map((example) => {
    const { demo, ...copy } = englishExamples[example.slug];
    const { officialName, ...demoCopy } = demo;
    return {
      ...copy,
      slug: example.slug,
      demo: { ...demoCopy, officialLink: { ...example.demo.officialLink, name: officialName } },
    };
  });
}

export function getJourneyPreviews(locale: Locale) {
  return getJourneyExamples(locale).map((example) => ({
    slug: example.slug,
    question: getJourneyDisplayQuestion(locale, example),
  }));
}

export function getJourneyDisplayQuestion(locale: Locale, { slug, question }: Pick<JourneyExample, "slug" | "question">) {
  return locale === "bn" && slug === "certified-khatian" ? "আমার খতিয়ানের কপি কোথায় পাব?" : question;
}
