import { copyFor, type Locale } from "@/lib/locale";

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

export type JourneyPreview =
  | { slug: JourneySlug; question: string }
  | { slug: string; question: string; followUp: string };

export function getJourneyPreviews(locale: Locale): JourneyPreview[] {
  const t = copyFor(locale);
  const calls = getJourneyExamples(locale).map((example) => ({
    slug: example.slug,
    question: getJourneyDisplayQuestion(locale, example),
  }));
  return [
    {
      slug: "mutation-process",
      question: t("জমির নামজারি করব কীভাবে?", "How do I apply for land mutation?"),
      followUp: t("জমি কি কিনেছেন, ওয়ারিশ হিসেবে পেয়েছেন, নাকি অন্যভাবে পেয়েছেন?", "Did you buy the land, inherit it, or acquire it another way?"),
    },
    {
      slug: "online-khatian",
      question: t("অনলাইনে খতিয়ান পাব কীভাবে?", "How can I get a khatian online?"),
      followUp: t("খতিয়ানটি শুধু দেখতে চান, নাকি সার্টিফায়েড কপি দরকার?", "Do you want to view the khatian or get a certified copy?"),
    },
    {
      slug: "online-land-tax",
      question: t("জমির খাজনা অনলাইনে দেব কীভাবে?", "How can I pay my land tax online?"),
      followUp: t("জমির হোল্ডিং নম্বর জানেন কি? আগে অনলাইনে খাজনা দিয়েছেন?", "Do you know the holding number? Have you paid land tax online before?"),
    },
    {
      slug: "inherited-land",
      question: t("ওয়ারিশি জমির নামজারি করব কীভাবে?", "How do I apply for mutation of inherited land?"),
      followUp: t("সব ওয়ারিশের নাম একই খতিয়ানে তুলতে চান, নাকি আলাদা খতিয়ান চান?", "Do the heirs want one joint khatian or separate ones?"),
    },
    {
      slug: "mutation-status",
      question: t("নামজারির আবেদনের অবস্থা দেখব কীভাবে?", "How can I check the status of my mutation application?"),
      followUp: t("আবেদন নম্বরটি কি আপনার কাছে আছে? কোন উপজেলায় আবেদন করেছেন?", "Do you have the application number? Which upazila did you apply in?"),
    },
    {
      slug: "mouza-map",
      question: t("মৌজা ম্যাপ কোথায় পাব?", "Where can I get a mouza map?"),
      followUp: t("কোন জেলা, উপজেলা ও মৌজার ম্যাপ দরকার? জরিপের নাম জানা আছে?", "Which district, upazila, and mouza is the map for? Do you know the survey name?"),
    },
    {
      slug: "mutation-papers",
      question: t("নামজারি করতে কী কী কাগজ লাগবে?", "What documents do I need for mutation?"),
      followUp: t("জমিটি কীভাবে পেয়েছেন? আপনার কাছে এখন কী কী কাগজ আছে?", "How did you acquire the land? Which papers do you already have?"),
    },
    {
      slug: "mutation-fee",
      question: t("নামজারির সরকারি ফি কত?", "What is the government fee for mutation?"),
      followUp: t("আবেদন করার সময়ের ফি জানতে চান, নাকি পুরো প্রক্রিয়ার মোট সরকারি ফি?", "Are you asking about the application fee or the total government fees for the whole process?"),
    },
    {
      slug: "mutation-time",
      question: t("নামজারি হতে কত দিন লাগে?", "How long does mutation take?"),
      followUp: t("ইতিমধ্যে আবেদন করেছেন কি? করে থাকলে কবে আবেদন করেছেন?", "Have you already applied? If so, when?"),
    },
    {
      slug: "heir-certificate",
      question: t("ওয়ারিশ সনদ কোথায় পাব?", "Where can I get an heir certificate?"),
      followUp: t("মৃত ব্যক্তির স্থায়ী ঠিকানা কোন ইউনিয়ন, পৌরসভা বা সিটি করপোরেশনে?", "Which union, municipality, or city corporation covers the deceased person’s permanent address?"),
    },
    {
      slug: "khatian-name-error",
      question: t("খতিয়ানে নাম ভুল থাকলে কী করব?", "What should I do if the name on my khatian is wrong?"),
      followUp: t("নামের বানানে ভুল আছে, নাকি অন্য কারও নাম লেখা আছে?", "Is the name misspelled, or does the khatian list someone else?"),
    },
    {
      slug: "plot-lookup",
      question: t("দাগ নম্বর দিয়ে জমির তথ্য পাব কীভাবে?", "How can I find land details using a plot number?"),
      followUp: t("দাগ নম্বরটি কোন মৌজার? কোন জরিপের দাগ নম্বর তা জানেন কি?", "Which mouza is the plot in? Do you know which survey the number comes from?"),
    },
    {
      slug: "before-purchase",
      question: t("জমি কেনার আগে কী কী যাচাই করব?", "What should I check before buying land?"),
      followUp: t("বিক্রেতা কী কী কাগজ দেখিয়েছেন? দলিল ও খতিয়ানে একই নাম আছে কি?", "Which papers has the seller shown you? Do the names on the deed and khatian match?"),
    },
    {
      slug: "land-tax-arrears",
      question: t("জমির খাজনা বাকি আছে কি না জানব কীভাবে?", "How do I check if I owe any land tax?"),
      followUp: t("সর্বশেষ কোন বছর পর্যন্ত খাজনা দিয়েছেন? সেই দাখিলাটি কি আছে?", "What was the last year you paid land tax for? Do you still have the receipt?"),
    },
    {
      slug: "download-receipt",
      question: t("খাজনার রসিদ ডাউনলোড করব কীভাবে?", "How can I download my land tax receipt?"),
      followUp: t("কোন অর্থবছরের রসিদ চান? খাজনা কি অনলাইনে দিয়েছিলেন?", "Which financial year is the receipt for? Did you pay online?"),
    },
    {
      slug: "mutation-rejected",
      question: t("নামজারির আবেদন বাতিল হলে কী করব?", "What should I do if my mutation application is rejected?"),
      followUp: t("আবেদন বাতিলের কারণ কি আদেশে লেখা আছে? আদেশের কপি পেয়েছেন?", "Does the order state why the application was rejected? Have you received a copy?"),
    },
    {
      slug: "missing-papers",
      question: t("জমির কাগজ হারিয়ে গেলে কী করব?", "What should I do if I lose my land documents?"),
      followUp: t("কোন কাগজটি হারিয়েছে—দলিল, খতিয়ান, দাখিলা নাকি অন্য কিছু?", "Which document did you lose—the deed, khatian, tax receipt, or something else?"),
    },
    {
      slug: "land-service-complaint",
      question: t("ভূমিসেবা নিয়ে অভিযোগ করব কোথায়?", "Where can I file a complaint about a land service?"),
      followUp: t("কোন সেবা নিয়ে অভিযোগ করতে চান? কী সমস্যা হয়েছে?", "Which service is your complaint about? What happened?"),
    },
    ...calls,
    {
      slug: "deed-khatian-mismatch",
      question: t("দলিল আমার নামে, খতিয়ানে অন্যের নাম—এখন কী করব?", "The deed is in my name, but the khatian lists someone else. What should I do?"),
      followUp: t("দলিল করার পর কি নামজারি করেছেন? কোন খতিয়ানে অন্যের নাম দেখছেন?", "Have you applied for mutation since registering the deed? Which khatian shows the other name?"),
    },
    {
      slug: "undivided-inheritance",
      question: t("ওয়ারিশি জমি ভাগ না করেও কি নামজারি করা যায়?", "Can we apply for mutation without dividing the inherited land?"),
      followUp: t("সব ওয়ারিশের নাম কি একই খতিয়ানে তুলতে চান?", "Do you want all the heirs listed on the same khatian?"),
    },
    {
      slug: "land-case-check",
      question: t("যে জমি কিনছি, সেটি নিয়ে মামলা আছে কি না জানব কীভাবে?", "How can I check if there’s a court case involving the land I’m buying?"),
      followUp: t("জমির মৌজা ও দাগ নম্বর জানেন? কোনো নির্দিষ্ট মামলার কথা শুনেছেন কি?", "Do you know the mouza and plot number? Have you heard about a specific case?"),
    },
  ];
}

export function getJourneyDisplayQuestion(locale: Locale, { slug, question }: Pick<JourneyExample, "slug" | "question">) {
  return locale === "bn" && slug === "certified-khatian" ? "আমার খতিয়ানের কপি কোথায় পাব?" : question;
}
