export const reviewed = "2026-12-10";

export const sources = {
  mutation: {
    title: "Mutation instructions",
    url: "https://mutation.land.gov.bd/nirdeshika",
    description:
      "The Ministry of Land’s instructions for preparing an e-mutation application.",
  },
  faq: {
    title: "Mutation questions and answers",
    url: "https://mutation.land.gov.bd/query",
    description:
      "Public explanations of mutation, khatian and parcel identifiers.",
  },
  records: {
    title: "Department of Land Records and Surveys",
    url: "https://dlrs.gov.bd/",
    description: "Survey notices and routes to public record and map services.",
  },
  tax: {
    title: "Land development tax portal",
    url: "https://ldtax.gov.bd/",
    description:
      "Official holding registration guidance, tax services and dakhila information.",
  },
  directory: {
    title: "Land services directory",
    url: "https://lsg-portal.land.gov.bd/",
    description:
      "Public destinations for settlement, acquisition, cases and other land services.",
  },
  acquisition: {
    title: "Land acquisition and requisition system",
    url: "https://larms.land.gov.bd/landing-page",
    description:
      "The Ministry’s published information on land acquisition and requisition.",
  },
  ministry: {
    title: "Ministry of Land overview",
    url: "https://minland.gov.bd/pages/static-pages/694032b935ce18e1c0561481",
    description:
      "An overview of record management, registration and the roles of land offices.",
  },
  bhumipedia: {
    title: "Bhumipedia · Land administration manual",
    url: "https://bhumipedia.land.gov.bd/ebook/view/216",
    description:
      "Public reading on land administration, including mutation and subdivision.",
  },
  grievance: {
    title: "Government grievance redress system",
    url: "https://www.grs.gov.bd/",
    description:
      "The public destination for grievances about government services.",
  },
};

export type Guide = {
  slug: string;
  title: string;
  bn: string;
  question: string;
  prep: string[];
  source: keyof typeof sources;
  group: string;
  ask: string;
};

export const guides: Guide[] = [
  {
    slug: "warish-certificate",
    title: "Heirship certificate",
    bn: "ওয়ারিশ সনদ",
    group: "Inheritance & mutation",
    source: "mutation",
    question:
      "An office has asked for an heirship certificate. Where do I begin?",
    prep: [
      "Write down the locality connected with the deceased person.",
      "List the family relationships you need to explain. Keep personal numbers off this site.",
    ],
    ask: "কোন কর্তৃপক্ষের ওয়ারিশ সনদ লাগবে, কীভাবে জানব?",
  },
  {
    slug: "inheritance-mutation",
    title: "Joint inheritance mutation",
    bn: "উত্তরাধিকারসূত্রে নামজারি",
    group: "Inheritance & mutation",
    source: "mutation",
    question:
      "My father left land. How do we start preparing for a joint record?",
    prep: [
      "Note the district, upazila and mouza shown on the available record.",
      "List which records and heirship documents the family already holds.",
      "Write down whether the family wants a joint entry or separate records. Ask the land office which route fits.",
    ],
    ask: "বাবার জমি আমাদের নামে করতে কোথা থেকে শুরু করব?",
  },
  {
    slug: "separate-inheritance-khatian",
    title: "Separate inheritance records",
    bn: "পৃথক খতিয়ান",
    group: "Inheritance & mutation",
    source: "faq",
    question:
      "We share an inherited record. What should I ask before seeking a separate one?",
    prep: [
      "Compare the names and plot references on your copies.",
      "Tell the office whether a joint record already exists and whether any part is disputed.",
    ],
    ask: "যৌথ খতিয়ান থেকে পৃথক খতিয়ানের বিষয়ে কী জানতে হবে?",
  },
  {
    slug: "purchase-mutation",
    title: "Mutation after purchase",
    bn: "ক্রয়সূত্রে নামজারি",
    group: "Inheritance & mutation",
    source: "mutation",
    question:
      "I have a deed for purchased land. What should I check before mutation?",
    prep: [
      "Locate the deed date and the mouza and plot references.",
      "Compare the spellings and land descriptions across your copies before contacting the office.",
    ],
    ask: "জমি কেনার পর নামজারির প্রস্তুতি কীভাবে নেব?",
  },
  {
    slug: "subdivision",
    title: "Splitting or combining parcels",
    bn: "জমাভাগ ও জমা একত্রিকরণ",
    group: "Inheritance & mutation",
    source: "bhumipedia",
    question: "How do I describe a request to split or combine recorded land?",
    prep: [
      "List the current holdings and the parcels involved.",
      "Write a short description of the change you want the office to explain.",
    ],
    ask: "জমাভাগের বিষয়ে ভূমি অফিসকে কী প্রশ্ন করব?",
  },
  {
    slug: "mutation-correction",
    title: "Correcting a mutation entry",
    bn: "নামজারি রেকর্ড সংশোধন",
    group: "Inheritance & mutation",
    source: "faq",
    question:
      "A name or number on my mutation record looks wrong. What should I compare?",
    prep: [
      "Copy the disputed field exactly as printed.",
      "Mark the matching field on your supporting copy and note the date and issuing office.",
    ],
    ask: "নামজারি রেকর্ডে ভুল থাকলে কী কী মিলিয়ে দেখব?",
  },
  {
    slug: "dag-and-mouza",
    title: "Find your plot identifiers",
    bn: "মৌজা, জরিপ ও দাগ",
    group: "Records & maps",
    source: "faq",
    question: "Which numbers describe my plot, survey and mouza?",
    prep: [
      "Locate the survey name, mouza name and dag on the document.",
      "Keep numbers from different survey periods on separate lines.",
    ],
    ask: "দাগ নম্বর আর খতিয়ান নম্বর কীভাবে আলাদা করব?",
  },
  {
    slug: "khatian-copy",
    title: "A certified khatian copy",
    bn: "খতিয়ানের সার্টিফাইড কপি",
    group: "Records & maps",
    source: "records",
    question: "How can I prepare to request a certified copy of a khatian?",
    prep: [
      "Find the district, upazila, mouza and survey type.",
      "Keep the khatian reference and spellings together when you open the official service.",
    ],
    ask: "খতিয়ানের কপি খুঁজতে কোন তথ্যগুলো লাগতে পারে?",
  },
  {
    slug: "mouza-map",
    title: "A certified mouza map",
    bn: "মৌজা ম্যাপের কপি",
    group: "Records & maps",
    source: "records",
    question: "I need the map for a mouza. How do I identify the right sheet?",
    prep: [
      "Read the mouza and survey name from the record.",
      "If your copy shows a sheet or JL number, note it separately from the plot number.",
    ],
    ask: "মৌজা ম্যাপের সঠিক শিট কীভাবে চিহ্নিত করব?",
  },
  {
    slug: "survey-objection",
    title: "A survey or record objection",
    bn: "জরিপ আপত্তি",
    group: "Records & maps",
    source: "records",
    question:
      "The survey entry and my documents differ. What should I take to the office?",
    prep: [
      "Record which survey stage or published notice your question concerns.",
      "List the conflicting entries side by side and check any deadline directly with the office.",
    ],
    ask: "জরিপ রেকর্ডে অমিল থাকলে কীভাবে বিষয়টি বুঝিয়ে বলব?",
  },
  {
    slug: "holding-correction",
    title: "A holding or tax-demand mismatch",
    bn: "হোল্ডিং ও করের দাবি সংশোধন",
    group: "Tax & receipts",
    source: "tax",
    question:
      "My holding or tax demand looks different from my papers. What should I check?",
    prep: [
      "Compare the holding reference and tax year on each paper.",
      "Keep the receipt date and the amount you question together.",
    ],
    ask: "হোল্ডিংয়ের তথ্যে অমিল থাকলে কী মিলিয়ে দেখব?",
  },
  {
    slug: "land-tax",
    title: "Land tax and dakhila",
    bn: "ভূমি উন্নয়ন কর ও দাখিলা",
    group: "Tax & receipts",
    source: "tax",
    question: "Where can I find my land-tax information and payment receipt?",
    prep: [
      "Locate the holding details and previous dakhila if you have one.",
      "Use the official tax portal to check amounts, payment options and receipts.",
    ],
    ask: "দাখিলা কী, আর সরকারি পোর্টালে কোথা থেকে শুরু করব?",
  },
  {
    slug: "deed-copy",
    title: "A deed or registered copy",
    bn: "দলিল নিবন্ধন ও নকল",
    group: "Offices & disputes",
    source: "ministry",
    question: "Which details will help an office identify a registered deed?",
    prep: [
      "Find the registration year, deed number and office name if available.",
      "Tell the registration office whether you seek a copy or guidance on a new registration.",
    ],
    ask: "দলিলের নকল খুঁজতে কী তথ্য গুছিয়ে রাখব?",
  },
  {
    slug: "revenue-case",
    title: "Understanding a revenue case",
    bn: "ভূমি রাজস্ব মামলা",
    group: "Offices & disputes",
    source: "directory",
    question: "I received a case reference. How do I prepare my questions?",
    prep: [
      "Find the named office, case year and date of the notice.",
      "Ask the issuing office or a qualified adviser to confirm the applicable deadline.",
    ],
    ask: "রাজস্ব মামলার নোটিশ পেলে কী তথ্য লিখে রাখব?",
  },
  {
    slug: "complaint",
    title: "Route a service complaint",
    bn: "ভূমিসেবা নিয়ে অভিযোগ",
    group: "Offices & disputes",
    source: "grievance",
    question: "Where should a complaint about a public land service go?",
    prep: [
      "Write down the service, office and dates involved.",
      "Keep any official reference with a short account of what happened and the response you seek.",
    ],
    ask: "সরকারি ভূমিসেবা নিয়ে অভিযোগ কোথায় জানাব?",
  },
  {
    slug: "khas-land",
    title: "Lease or khas land settlement",
    bn: "ইজারা ও খাসজমি বন্দোবস্ত",
    group: "Offices & disputes",
    source: "directory",
    question: "Which notice or office should I consult about settlement?",
    prep: [
      "Note the district, mouza and type of land in the notice.",
      "Ask the responsible office to confirm that a notice applies to this parcel and is current.",
    ],
    ask: "খাসজমির বন্দোবস্ত বিষয়ে কোন তথ্য যাচাই করব?",
  },
  {
    slug: "acquisition",
    title: "Acquisition and compensation",
    bn: "ভূমি অধিগ্রহণ ও ক্ষতিপূরণ",
    group: "Offices & disputes",
    source: "acquisition",
    question:
      "An acquisition notice mentions my land. How do I organize my questions?",
    prep: [
      "Copy the project name, case reference and issuing office from the notice.",
      "Preserve the notice and ask the named office to confirm dates and the next step.",
    ],
    ask: "অধিগ্রহণের নোটিশে কোন তথ্যগুলো আগে দেখব?",
  },
  {
    slug: "land-information",
    title: "General land information",
    bn: "সাধারণ ভূমি সহায়তা",
    group: "Offices & disputes",
    source: "directory",
    question: "I know my land question, but I do not know the service name.",
    prep: [
      "Describe the outcome you want in one sentence.",
      "Note whether you have a deed, map, khatian, tax receipt or office notice.",
    ],
    ask: "আমার প্রশ্নের জন্য কোন ভূমিসেবা প্রযোজ্য?",
  },
];
