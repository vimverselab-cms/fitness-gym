/* ==========================================================================
   IRONVOLT — SITE DATA
   All plans, classes, the weekly timetable, trainers and shop products live
   here. Add an item once and every page picks it up automatically.
   ========================================================================== */

/* Copyright-free CDN images. Change these URLs to swap the photography. */
const IMG = (id, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const PEX = (id, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

const HERO_VIDEO =
  "https://videos.pexels.com/video-files/4745812/4745812-hd_1280_720_25fps.mp4";
const HERO_POSTER = IMG("photo-1605296867304-46d5465a13f1", 1800);

/* --------------------------------------------------------------------------
   Membership plans
   -------------------------------------------------------------------------- */
const PLANS = [
  {
    id: "offpeak",
    name: "Off-Peak",
    tagline: "Train smart, beat the crowd.",
    prices: { monthly: 2200, quarterly: 6000, yearly: 19800 },
    admissionFee: 1000,
    popular: false,
    features: [
      "Gym access, 6am–4pm",
      "Cardio + free weights floor",
      "Locker and shower",
      "1 group class per week",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    tagline: "Your first serious 90 days.",
    prices: { monthly: 3500, quarterly: 9000, yearly: 30000 },
    admissionFee: 1500,
    popular: false,
    features: [
      "Full-day gym access",
      "2 group classes per week",
      "Body composition assessment",
      "Locker and shower",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "The one most members pick.",
    prices: { monthly: 5500, quarterly: 15000, yearly: 48000 },
    admissionFee: 2000,
    popular: true,
    features: [
      "Unlimited group classes",
      "Sauna and recovery room",
      "Monthly InBody scan",
      "1 PT session every month",
      "2 guest passes per month",
    ],
  },
  {
    id: "elite",
    name: "Elite",
    tagline: "Private coaching energy, every day.",
    prices: { monthly: 8500, quarterly: 24000, yearly: 78000 },
    admissionFee: 2500,
    popular: false,
    features: [
      "24/7 all-access key fob",
      "4 PT sessions every month",
      "Personal nutrition plan",
      "Towel and laundry service",
      "Priority class booking",
      "4 guest passes per month",
    ],
  },
];

/* --------------------------------------------------------------------------
   Group classes
   -------------------------------------------------------------------------- */
const CLASSES = [
  {
    id: "power-yoga",
    name: "Power Yoga",
    image: IMG("photo-1575052814086-f385e2e2ad1b"),
    level: "All levels",
    duration: "60 min",
    description:
      "Slow flow, deep stretch, strong core. Built for lifters who forget to breathe.",
    intensity: 2,
  },
  {
    id: "hiit-furnace",
    name: "HIIT Furnace",
    image: IMG("photo-1518611012118-696072aa579a"),
    level: "Intermediate",
    duration: "45 min",
    description:
      "Forty seconds on, twenty off. Sleds, sprints and battle ropes until the bell.",
    intensity: 4,
  },
  {
    id: "zumba-blast",
    name: "Zumba Blast",
    image: IMG("photo-1526506118085-60ce8714f8c5"),
    level: "All levels",
    duration: "50 min",
    description:
      "Bollywood and Latin beats, zero choreography stress. The cardio you will actually enjoy.",
    intensity: 3,
  },
  {
    id: "crossfit-wod",
    name: "CrossFit WOD",
    image: IMG("photo-1534258936925-c58bed479fcb"),
    level: "Advanced",
    duration: "60 min",
    description:
      "Coach-led WODs with barbell, kettlebell and bodyweight. Scaled options every round.",
    intensity: 5,
  },
  {
    id: "barbell-strength",
    name: "Barbell Strength",
    image: IMG("photo-1517836357463-d25dfeac3438"),
    level: "Intermediate",
    duration: "60 min",
    description:
      "Squat, bench, deadlift. Progressive loading with a coach watching every rep.",
    intensity: 4,
  },
  {
    id: "boxing-conditioning",
    name: "Boxing Conditioning",
    image: PEX(9669473),
    level: "All levels",
    duration: "55 min",
    description:
      "Stance, footwork and heavy bag rounds. No sparring, all sweat.",
    intensity: 4,
  },
];

/* --------------------------------------------------------------------------
   Weekly timetable — day: Sat, Sun, Mon, Tue, Wed, Thu, Fri
   Times are 24-hour. classId and trainerId must match the lists above.
   -------------------------------------------------------------------------- */
const SCHEDULE = [
  { day: "Sat", time: "07:00", classId: "hiit-furnace", trainerId: "farhan-ahmed" },
  { day: "Sat", time: "08:00", classId: "power-yoga", trainerId: "nusrat-jahan" },
  { day: "Sat", time: "17:30", classId: "barbell-strength", trainerId: "rakib-hasan" },
  { day: "Sat", time: "19:00", classId: "boxing-conditioning", trainerId: "farhan-ahmed" },

  { day: "Sun", time: "06:30", classId: "barbell-strength", trainerId: "rakib-hasan" },
  { day: "Sun", time: "08:30", classId: "zumba-blast", trainerId: "sadia-islam" },
  { day: "Sun", time: "17:00", classId: "crossfit-wod", trainerId: "rakib-hasan" },
  { day: "Sun", time: "18:30", classId: "hiit-furnace", trainerId: "sadia-islam" },

  { day: "Mon", time: "07:00", classId: "power-yoga", trainerId: "nusrat-jahan" },
  { day: "Mon", time: "09:00", classId: "hiit-furnace", trainerId: "farhan-ahmed" },
  { day: "Mon", time: "17:30", classId: "boxing-conditioning", trainerId: "farhan-ahmed" },
  { day: "Mon", time: "19:30", classId: "barbell-strength", trainerId: "rakib-hasan" },

  { day: "Tue", time: "06:30", classId: "crossfit-wod", trainerId: "rakib-hasan" },
  { day: "Tue", time: "08:30", classId: "zumba-blast", trainerId: "sadia-islam" },
  { day: "Tue", time: "17:00", classId: "power-yoga", trainerId: "nusrat-jahan" },
  { day: "Tue", time: "18:30", classId: "barbell-strength", trainerId: "rakib-hasan" },

  { day: "Wed", time: "07:00", classId: "hiit-furnace", trainerId: "sadia-islam" },
  { day: "Wed", time: "08:30", classId: "power-yoga", trainerId: "nusrat-jahan" },
  { day: "Wed", time: "17:30", classId: "boxing-conditioning", trainerId: "farhan-ahmed" },
  { day: "Wed", time: "19:00", classId: "crossfit-wod", trainerId: "rakib-hasan" },

  { day: "Thu", time: "06:30", classId: "barbell-strength", trainerId: "rakib-hasan" },
  { day: "Thu", time: "08:00", classId: "zumba-blast", trainerId: "sadia-islam" },
  { day: "Thu", time: "17:00", classId: "hiit-furnace", trainerId: "farhan-ahmed" },
  { day: "Thu", time: "18:30", classId: "power-yoga", trainerId: "nusrat-jahan" },

  { day: "Fri", time: "15:30", classId: "crossfit-wod", trainerId: "rakib-hasan" },
  { day: "Fri", time: "16:30", classId: "zumba-blast", trainerId: "sadia-islam" },
];

/* --------------------------------------------------------------------------
   Trainers and personal-training packages
   -------------------------------------------------------------------------- */
const TRAINERS = [
  {
    id: "rakib-hasan",
    name: "Rakib Hasan",
    photo: IMG("photo-1567013127542-490d757e51fc", 1000),
    role: "Head Strength Coach",
    experience: "12 yrs",
    specialities: ["Powerlifting", "Strength", "Hypertrophy"],
    certifications: ["NSCA-CSCS", "IPF Level 2 Coach", "First Aid & CPR"],
    bio: "Rakib built his first platform in a Mohammadpur garage and has coached national powerlifters since 2016. He believes in boring, repeatable strength: clean technique, honest loads and a plan you can actually follow. Expect him to ask about your sleep before he touches your programme.",
    ptPackages: [
      { id: "pt-rakib-8", name: "Foundations", sessions: 8, price: 12000 },
      { id: "pt-rakib-12", name: "Momentum", sessions: 12, price: 16500 },
      { id: "pt-rakib-24", name: "Total Strength", sessions: 24, price: 30000 },
    ],
  },
  {
    id: "farhan-ahmed",
    name: "Farhan Ahmed",
    photo: IMG("photo-1581009146145-b5ef050c2e1e", 1000),
    role: "Conditioning & Boxing Coach",
    experience: "8 yrs",
    specialities: ["HIIT", "Boxing", "Fat Loss"],
    certifications: ["ACE-CPT", "Precision Nutrition L1", "Boxing Fitness L2"],
    bio: "A former amateur boxer, Farhan runs the loudest hour of your week. His sessions mix bag work, sled pushes and interval circuits, scaled so a first-timer and a seasoned fighter can share the floor. He will still make you finish the round.",
    ptPackages: [
      { id: "pt-farhan-8", name: "Ignite", sessions: 8, price: 10000 },
      { id: "pt-farhan-12", name: "Fight Camp", sessions: 12, price: 14000 },
      { id: "pt-farhan-24", name: "Contender", sessions: 24, price: 26000 },
    ],
  },
  {
    id: "nusrat-jahan",
    name: "Nusrat Jahan",
    photo: IMG("photo-1599901860904-17e6ed7083a0", 1000),
    role: "Yoga & Mobility Lead",
    experience: "9 yrs",
    specialities: ["Yoga", "Mobility", "Recovery"],
    certifications: ["RYT-500", "FRC Mobility Specialist", "Pre/Post Natal Yoga"],
    bio: "Nusrat teaches the class your joints have been asking for. Her flows rebuild range of motion around heavy training, and her mobility screens have rescued more than a few desk-bound shoulders. Calm voice, ruthless attention to alignment.",
    ptPackages: [
      { id: "pt-nusrat-8", name: "Reset", sessions: 8, price: 11000 },
      { id: "pt-nusrat-12", name: "Flow State", sessions: 12, price: 15500 },
      { id: "pt-nusrat-24", name: "Mobility Year", sessions: 24, price: 28000 },
    ],
  },
  {
    id: "sadia-islam",
    name: "Sadia Islam",
    photo: IMG("photo-1532384748853-8f54a8f476e2", 1000),
    role: "HIIT & Dance Fitness Coach",
    experience: "7 yrs",
    specialities: ["HIIT", "Zumba", "Endurance"],
    certifications: ["ACE Group Fitness", "Zumba Basic 1", "HIIT Specialist"],
    bio: "Sadia's class feels like a party until the last eight minutes, when it definitely feels like training. She specialises in beginners who think they hate cardio, and in making a 45-minute session disappear. Bring water. Bring rhythm if you have it.",
    ptPackages: [
      { id: "pt-sadia-8", name: "Kickstart", sessions: 8, price: 9500 },
      { id: "pt-sadia-12", name: "Rhythm & Burn", sessions: 12, price: 13500 },
      { id: "pt-sadia-24", name: "Endurance Lab", sessions: 24, price: 25000 },
    ],
  },
];

/* --------------------------------------------------------------------------
   Supplement and gear shop
   Prices are in BDT. Options are optional — leave an empty array to hide
   that selector on the product card.
   -------------------------------------------------------------------------- */
const PRODUCTS = [
  {
    id: "whey-protein",
    name: "Volt Whey Isolate",
    category: "Protein",
    images: [IMG("photo-1693996045899-7cf0ac0229c7", 700)],
    options: {
      flavours: ["Chocolate", "Vanilla", "Mango"],
      sizes: ["2 lb"],
    },
    price: 4800,
    oldPrice: 5600,
    description: "27 g protein per scoop, low lactose, mixes clean in water.",
    badge: "Best seller",
  },
  {
    id: "mass-gainer",
    name: "Clean Mass Gainer",
    category: "Protein",
    images: [IMG("photo-1693996045300-521e9d08cabc", 700)],
    options: {
      flavours: ["Chocolate", "Vanilla"],
      sizes: ["5 lb"],
    },
    price: 6500,
    oldPrice: 7400,
    description: "Complex carbs and 50 g protein for hard gainers, no junk fillers.",
    badge: null,
  },
  {
    id: "pre-workout",
    name: "Volt Pre-Workout",
    category: "Performance",
    images: [IMG("photo-1763747958224-7726941b0b15", 700)],
    options: {
      flavours: ["Blue Raspberry", "Watermelon"],
      sizes: ["30 servings"],
    },
    price: 3200,
    oldPrice: 3800,
    description: "200 mg caffeine, citrulline and beta-alanine. No sugar crash.",
    badge: null,
  },
  {
    id: "creatine",
    name: "Micronised Creatine",
    category: "Performance",
    images: [IMG("photo-1593095948071-474c5cc2989d", 700)],
    options: {
      flavours: ["Unflavoured"],
      sizes: ["500 g"],
    },
    price: 2200,
    oldPrice: null,
    description: "Five grams a day, 100 servings. The most studied supplement there is.",
    badge: "Staple",
  },
  {
    id: "shaker",
    name: "Steel Core Shaker",
    category: "Gear",
    images: [PEX(4378601, 700)],
    options: {
      flavours: ["Matte Black", "Volt Red"],
      sizes: ["700 ml"],
    },
    price: 850,
    oldPrice: 1100,
    description: "Leak-proof lid, stainless mixing ball, fits every cup holder we tried.",
    badge: null,
  },
  {
    id: "resistance-bands",
    name: "Resistance Band Set",
    category: "Gear",
    images: [PEX(6516206, 700)],
    options: {
      flavours: [],
      sizes: ["Set of 3"],
    },
    price: 1450,
    oldPrice: 1800,
    description: "Light, medium and heavy loop bands for warm-ups and home sessions.",
    badge: null,
  },
  {
    id: "speed-rope",
    name: "Speed Rope",
    category: "Gear",
    images: [PEX(6339679, 700)],
    options: {
      flavours: [],
      sizes: ["One size"],
    },
    price: 950,
    oldPrice: 1200,
    description: "Ball-bearing handles and an adjustable steel cable. Double-unders welcome.",
    badge: null,
  },
  {
    id: "gym-duffel",
    name: "Everyday Gym Duffel",
    category: "Gear",
    images: [PEX(8555349, 700)],
    options: {
      flavours: ["Black", "Olive"],
      sizes: ["35 L"],
    },
    price: 2800,
    oldPrice: 3400,
    description: "Separate shoe compartment, wet pocket and a strap that survives Dhaka traffic.",
    badge: null,
  },
];

/* --------------------------------------------------------------------------
   Transformation stories (illustrative — see the disclaimer in the slider)
   -------------------------------------------------------------------------- */
const STORIES = [
  {
    name: "Rafiq, 34",
    result: "18 kg down in 9 months",
    image: IMG("photo-1605296867304-46d5465a13f1", 1000),
    quote:
      "I had tried three gyms before this one. The difference was somebody actually checking my form every week. I stopped guessing and started showing up.",
    detail: "Starter membership + 12 PT sessions",
  },
  {
    name: "Tanvir, 27",
    result: "9 kg lean mass added",
    image: IMG("photo-1594737625785-a6cbdabd333c", 1000),
    quote:
      "Rakib gave me four lifts and told me not to invent anything else for six months. Boring plan, very un-boring results.",
    detail: "Pro membership + strength coaching",
  },
  {
    name: "Mehjabin, 31",
    result: "First 100 kg deadlift",
    image: IMG("photo-1550345332-09e3ac987658", 1000),
    quote:
      "The women's floor is genuinely comfortable. I learned to lift here, and now I coach my own friends through their first session.",
    detail: "Elite membership + 24 PT sessions",
  },
];

/* --------------------------------------------------------------------------
   Facility gallery (also used by the lightbox)
   -------------------------------------------------------------------------- */
const GALLERY = [
  {
    image: IMG("photo-1571902943202-507ec2618e8f", 1200),
    alt: "Treadmill row inside the dark IRONVOLT training floor",
    caption: "The engine room — cardio floor",
  },
  {
    image: IMG("photo-1534438327276-14e5300c3a48", 1200),
    alt: "Long dumbbell rack with members training in the background",
    caption: "Free weights, 2.5–60 kg",
  },
  {
    image: IMG("photo-1593079831268-3381b0db4a77", 1200),
    alt: "Rows of cardio machines in a low-lit gym",
    caption: "Conditioning bay",
  },
  {
    image: IMG("photo-1517838277536-f5f99be501cd", 1200),
    alt: "Loaded barbell resting on a gym floor",
    caption: "Six competition platforms",
  },
  {
    image: IMG("photo-1599058917212-d750089bc07e", 1200),
    alt: "Athletes training with battle ropes on the conditioning floor",
    caption: "Conditioning floor",
  },
  {
    image: IMG("photo-1583454110551-21f2fa2afe61", 1200),
    alt: "Close-up of dumbbells on a rack",
    caption: "Dumbbells up to 60 kg",
  },
];

/* --------------------------------------------------------------------------
   FAQ
   -------------------------------------------------------------------------- */
const FAQS = [
  {
    q: "Do I need to book group classes?",
    a: "Yes — class spots are capped at 16 so the coach can actually coach. Members book through the WhatsApp desk up to 24 hours ahead. Pro and Elite members get priority booking.",
  },
  {
    q: "Is there an admission fee?",
    a: "There is a one-time admission fee that covers your access card, fitness assessment and onboarding session. It depends on the plan you pick and is shown clearly in the bag before you check out.",
  },
  {
    q: "Can I freeze my membership?",
    a: "You can freeze for up to 30 days per year for travel, illness or exams. Send the dates on WhatsApp at least 48 hours before the freeze starts. The freeze is free for Pro and Elite; Starter and Off-Peak carry a small admin charge.",
  },
  {
    q: "Do you offer a free trial?",
    a: "Yes. Book a free trial day on WhatsApp and we will set you up with a floor tour, a movement screen and one group class. No card required, no sales pitch at the end.",
  },
  {
    q: "Are the supplements authentic?",
    a: "Every product is sourced from the authorised importer and carries a batch number and expiry date. If a sealed product does not suit you, return it within 7 days with the seal intact.",
  },
  {
    q: "How do I pay?",
    a: "Membership and shop payments are confirmed at reception. We accept cash, bKash, Nagad and cards. Nothing is charged online — your WhatsApp request is a booking, not a payment.",
  },
];
