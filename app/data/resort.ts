/**
 * Dream Gate sample catalogue.
 *
 * Dream Gate is a fictional resort. Every name, price, capacity, opening hour
 * and operating status below is SAMPLE DATA for demonstration only and is not
 * live operational information. Photography is from Unsplash (free licence).
 *
 * This file intentionally has no runtime imports so `npm run db:seed` can read
 * it directly with Node and regenerate db.json for json-server.
 */
import type {
  AddOn,
  CabanaType,
  DiningVenue,
  Experience,
  FaqItem,
  Offer,
  ResortInfo,
  RoomType,
  TicketType,
  WaterAttraction,
} from "../types/resort";

export const resortInfo: ResortInfo = {
  name: "Dream Gate Waterpark & Resort",
  tagline: "Make a splash. Stay a little longer.",
  addressLines: ["Coastal Road, Lagoon District", "Sample address — fictional resort"],
  phone: "+63 2 8000 0000 (sample)",
  email: "stay@dreamgate.example",
  parkHours: "Waterpark daily 10:00–18:00 · Twilight entry from 15:00",
  checkIn: "15:00",
  checkOut: "12:00",
};

export const attractions: WaterAttraction[] = [
  {
    id: "riptide-drop",
    name: "Riptide Drop",
    category: "thrill",
    tagline: "A near-vertical launch into a 120-metre body slide.",
    description:
      "Step into the launch capsule, cross your arms and wait for the floor to open. Riptide Drop is the tallest body slide at Dream Gate, finishing in a long run-out over the lagoon.",
    photo: { id: "1646207683942-971653b6f6c2", alt: "Rider speeding down an orange water slide between palm trees" },
    minHeightCm: 122,
    intensity: 5,
    status: "open",
    safety: [
      "Riders must be 122–196 cm tall and under 136 kg.",
      "Not recommended for guests with back, neck or heart conditions, or who are pregnant.",
      "Remove glasses, jewellery and loose items before climbing the tower.",
    ],
    featured: true,
    accent: "#ec6a4c",
  },
  {
    id: "cyclone-twist",
    name: "Cyclone Twist",
    category: "thrill",
    tagline: "An enclosed tube slide with three high-banked spirals.",
    description:
      "Total darkness, sudden light and three tight spirals. Cyclone Twist rides solo or tandem on a clear double tube.",
    photo: { id: "1691293882027-177e51726845", alt: "Looking up a red enclosed water slide against the sky" },
    minHeightCm: 117,
    intensity: 4,
    status: "open",
    safety: [
      "Minimum height 117 cm. Tandem riders must have a combined weight under 180 kg.",
      "Keep arms and legs inside the tube and hold both handles throughout.",
    ],
    accent: "#d9533a",
  },
  {
    id: "sunburst-racers",
    name: "Sunburst Racers",
    category: "thrill",
    tagline: "Six-lane mat racer — first one to the splashdown wins.",
    description:
      "Grab a mat, line up with your crew and race head-first down six parallel lanes with a photo finish at the bottom.",
    photo: { id: "1739295194212-0602c4d1e797", alt: "Multi-lane mat racer slide with palm trees" },
    minHeightCm: 107,
    intensity: 3,
    status: "opens-later",
    statusNote: "Opens at 11:00",
    safety: ["Minimum height 107 cm.", "Ride head-first on your stomach, holding the mat handles."],
    featured: true,
    accent: "#e9a23b",
  },
  {
    id: "island-hopper",
    name: "Island Hopper",
    category: "family",
    tagline: "A tower of open slides that ends in the warmest pool in the park.",
    description:
      "Seven colourful open slides of different speeds, so every member of the family can choose their own adventure.",
    photo: { id: "1781914745792-bb52a85fc3e2", alt: "Colourful water slides towering over a bright blue pool" },
    minHeightCm: 107,
    supervision: "Guests under 122 cm must be accompanied by an adult.",
    intensity: 3,
    status: "open",
    safety: ["Minimum height 107 cm.", "One rider at a time, feet first, lying on your back."],
    featured: true,
    accent: "#0e9aa0",
  },
  {
    id: "coconut-rapids",
    name: "Coconut Rapids",
    category: "family",
    tagline: "Four-seat family raft through tunnels and waterfalls.",
    description:
      "Pile into a cloverleaf raft and spin through jungle tunnels, under a waterfall and into a splash pool.",
    photo: { id: "1790699593264-9394fbe3832f", alt: "Guest riding an inner tube down a water slide into a pool" },
    minHeightCm: 97,
    supervision: "Guests under 122 cm must ride with an adult.",
    intensity: 2,
    status: "open",
    safety: ["Minimum height 97 cm.", "Rafts seat 2–4 riders with a maximum combined weight of 360 kg."],
    featured: true,
    accent: "#2f6b4f",
  },
  {
    id: "reef-run",
    name: "Reef Run",
    category: "family",
    tagline: "Gentle tube ride for the whole crew.",
    description:
      "Link tubes together and drift through a sequence of mini drops and calm pools. A good first ride for younger guests.",
    photo: { id: "1790699592922-3f9d42b50254", alt: "Family in life vests floating on inner tubes" },
    supervision: "Life vests required for guests under 122 cm.",
    intensity: 2,
    status: "maintenance",
    statusNote: "Scheduled maintenance today",
    safety: ["Life vests are provided free of charge at the ride entrance."],
    accent: "#3bb8b5",
  },
  {
    id: "tidepool-cove",
    name: "Tidepool Cove",
    category: "kids",
    tagline: "A splash playground with a tipping bucket every few minutes.",
    description:
      "Water cannons, spray arches, rope bridges and a giant tipping bucket. Water depth never exceeds 30 cm.",
    photo: { id: "1790699591318-3e51966ea13c", alt: "Children playing among colourful spray features" },
    supervision: "Children must be supervised by an adult at all times.",
    intensity: 1,
    status: "open",
    safety: ["Swim nappies required for children not yet toilet trained.", "No running on the play structure."],
    featured: true,
    accent: "#e9a23b",
  },
  {
    id: "little-lagoon",
    name: "Little Lagoon Slides",
    category: "kids",
    tagline: "Mini slides sized for our smallest splashers.",
    description:
      "Short, shallow slides with soft landings into a 25 cm pool. Designed for children up to 120 cm.",
    photo: { id: "1706843540922-5682f3ad5b98", alt: "Child going down a small orange slide in a play pool" },
    supervision: "For guests under 120 cm. An adult must stay at the pool edge.",
    intensity: 1,
    status: "open",
    safety: ["Maximum height 120 cm.", "One child per slide at a time."],
    accent: "#ec6a4c",
  },
  {
    id: "lazy-palms-river",
    name: "Lazy Palms River",
    category: "relaxation",
    tagline: "A 600-metre river through palms, mist and shade.",
    description:
      "Find a tube and float a slow loop of the park under palm canopy, past a misting grotto and the cabana terraces.",
    photo: { id: "1775807319100-caeac311698f", alt: "Guests floating on a winding lazy river surrounded by palms" },
    supervision: "Guests under 122 cm must wear a life vest and stay with an adult.",
    intensity: 1,
    status: "open",
    safety: ["Water depth 0.9 m.", "Tubes are optional and provided at each entry point."],
    featured: true,
    accent: "#2f6b4f",
  },
  {
    id: "horizon-pool",
    name: "Horizon Pool",
    category: "relaxation",
    tagline: "Adults-only infinity pool facing the sunset.",
    description:
      "A quiet infinity-edge pool with in-water loungers and a swim-up bar. Reserved for guests aged 18 and over.",
    photo: { id: "1758192838598-a1de4da5dcaf", alt: "Infinity pool at sunset framed by palm trees" },
    minAge: 18,
    intensity: 1,
    status: "open",
    safety: ["Guests 18+ only. ID may be requested.", "No glassware in the pool."],
    accent: "#0b3b4f",
  },
  {
    id: "great-wave-lagoon",
    name: "Great Wave Lagoon",
    category: "pools",
    tagline: "Our 4,000 m² wave pool, with a fresh set every ten minutes.",
    description:
      "From ankle-deep shallows to two-metre swells. Shaded loungers line the beach and lifeguards are on duty throughout.",
    photo: { id: "1790699593079-91eebca4299c", alt: "Large blue wave pool with loungers and umbrellas" },
    supervision: "Guests under 122 cm must wear a life vest in water deeper than 1 m.",
    intensity: 2,
    status: "open",
    safety: ["Weak swimmers should stay in the shallow zone.", "Wave sessions run for 10 minutes on, 5 minutes off."],
    featured: true,
    accent: "#0e9aa0",
  },
  {
    id: "surf-reef",
    name: "Surf Reef",
    category: "pools",
    tagline: "Engineered waves for bodyboard and surf sessions.",
    description:
      "Book a coached session or ride the open session. Boards and helmets included.",
    photo: { id: "1781060364676-f5b31a3b1eb0", alt: "Surfer riding an engineered wave in a surf pool" },
    minAge: 8,
    intensity: 4,
    status: "opens-later",
    statusNote: "Sessions from 13:00",
    safety: ["Guests must be confident swimmers.", "Helmets are mandatory for guests under 16."],
    accent: "#114e66",
  },
];

export const ticketTypes: TicketType[] = [
  {
    id: "standard",
    name: "Day Pass",
    description: "Full-day access to every slide, pool and the lazy river.",
    hours: "10:00–18:00",
    adultPrice: 1850,
    childPrice: 1350,
    perks: ["All attractions", "Life vests and tubes", "Shaded public loungers"],
    popular: true,
  },
  {
    id: "express",
    name: "Express Day Pass",
    description: "Skip the main queues on thrill and family slides.",
    hours: "10:00–18:00",
    adultPrice: 2650,
    childPrice: 1950,
    perks: ["Everything in Day Pass", "Express lanes on 6 slides", "Reserved lounger pair", "Locker included"],
  },
  {
    id: "twilight",
    name: "Twilight Pass",
    description: "Arrive after lunch for golden-hour slides.",
    hours: "15:00–18:00",
    adultPrice: 1250,
    childPrice: 950,
    perks: ["All attractions after 15:00", "Life vests and tubes"],
  },
];

export const addOns: AddOn[] = [
  {
    id: "locker",
    name: "Locker",
    description: "Large locker for the day, app-unlocked.",
    price: 250,
    unit: "per item",
    appliesTo: ["day-pass", "cabana"],
    maxQuantity: 4,
  },
  {
    id: "towel-kit",
    name: "Towel kit",
    description: "Two bath towels and a waterproof pouch.",
    price: 180,
    unit: "per item",
    appliesTo: ["day-pass"],
    maxQuantity: 6,
  },
  {
    id: "lunch",
    name: "Lunch voucher",
    description: "Any main and drink at Coral Kitchen or Sandbar Grill.",
    price: 450,
    unit: "per item",
    appliesTo: ["day-pass"],
    maxQuantity: 12,
  },
  {
    id: "photo",
    name: "Ride photo pack",
    description: "All of your ride photos, downloadable after your visit.",
    price: 900,
    unit: "per booking",
    appliesTo: ["day-pass", "cabana"],
    maxQuantity: 1,
  },
  {
    id: "fruit-platter",
    name: "Tropical fruit platter",
    description: "Seasonal fruit and chilled coconuts for the cabana.",
    price: 950,
    unit: "per item",
    appliesTo: ["cabana"],
    maxQuantity: 3,
  },
  {
    id: "cabana-lunch",
    name: "Cabana lunch service",
    description: "Lunch served to your cabana. Charged per guest.",
    price: 650,
    unit: "per guest",
    appliesTo: ["cabana"],
    maxQuantity: 1,
  },
  {
    id: "celebration",
    name: "Celebration set-up",
    description: "Balloons, a cake and a banner for birthdays and milestones.",
    price: 2200,
    unit: "per booking",
    appliesTo: ["cabana"],
    maxQuantity: 1,
  },
];

export const cabanas: CabanaType[] = [
  {
    id: "lagoon-cabana",
    name: "Lagoon Cabana",
    location: "Great Wave Lagoon beach",
    description:
      "A shaded, curtained cabana on the wave pool beach with loungers, a ceiling fan and a mini fridge stocked with water.",
    photo: { id: "1774552803490-1c95b9020453", alt: "Curtained poolside cabana with cushioned seating" },
    maxGuests: 6,
    inclusions: ["2 loungers and a sofa", "Ceiling fan and power outlets", "Mini fridge with 6 bottled waters", "Towels for 6"],
    prices: { morning: 3500, afternoon: 3500, "full-day": 6000 },
    inventory: 10,
  },
  {
    id: "riverside-cabana",
    name: "Riverside Cabana",
    location: "Lazy Palms River bend",
    description:
      "A thatched cabana right on the bend of the lazy river, with private river steps and extra space for bigger groups.",
    photo: { id: "1733253870394-d7feafd52891", alt: "Thatched pavilion beside a resort pool with loungers" },
    maxGuests: 8,
    inclusions: ["Private river access", "4 loungers and a dining table", "Mini fridge and fan", "Tubes for 8"],
    prices: { morning: 4500, afternoon: 4500, "full-day": 7800 },
    inventory: 6,
  },
  {
    id: "premier-cabana",
    name: "Premier Cabana",
    location: "Horizon terrace",
    description:
      "Our largest cabana, with a dedicated host, a private shower and priority food service from Tide & Lime.",
    photo: { id: "1584132967334-10e028bd69f7", alt: "Wooden deck with table and chairs overlooking the sea" },
    maxGuests: 10,
    inclusions: ["Dedicated cabana host", "Private outdoor shower", "Stocked fridge and fruit on arrival", "Express lanes for up to 10"],
    prices: { morning: 7000, afternoon: 7000, "full-day": 12000 },
    inventory: 3,
    hostIncluded: true,
  },
  {
    id: "poolside-daybed",
    name: "Poolside Daybed",
    location: "Calm Cove pool",
    description: "A double daybed with a parasol on the quiet side of the park. Ideal for two.",
    photo: { id: "1549294413-26f195200c16", alt: "Wooden loungers beside a pool surrounded by palm trees" },
    maxGuests: 2,
    inclusions: ["Double daybed with parasol", "2 towels", "Welcome drinks"],
    prices: { morning: 1500, afternoon: 1500, "full-day": 2500 },
    inventory: 16,
  },
];

export const rooms: RoomType[] = [
  {
    id: "garden-deluxe",
    name: "Garden Deluxe Room",
    summary: "Calm, light-filled room opening onto the tropical gardens.",
    description:
      "Teak furniture, linen bedding and a shaded terrace that opens straight onto the gardens. Five minutes' walk from the waterpark gate.",
    photos: [
      { id: "1611892440504-42a792e24d32", alt: "Hotel bedroom with teak bed, teal cushions and a garden view" },
      { id: "1582719478250-c89cae4dc85b", alt: "White bed linen on a wooden bed frame" },
    ],
    sizeSqm: 34,
    maxGuests: 3,
    maxAdults: 2,
    beds: "1 king or 2 twin beds",
    view: "Garden",
    amenities: ["Private terrace", "Rain shower", "Smart TV", "Coffee and tea set", "Daily waterpark access"],
    pricePerNight: 7800,
    inventory: 40,
    featured: true,
  },
  {
    id: "lagoon-king",
    name: "Lagoon View King",
    summary: "A balcony above the wave lagoon, made for two.",
    description:
      "Wake up to the first wave set of the day. Floor-to-ceiling glass, a deep soaking tub and a balcony with two loungers.",
    photos: [
      { id: "1770232274485-b35ee5092cbe", alt: "Bedroom with king bed and blue accents" },
      { id: "1618773928121-c32242e63f39", alt: "Crisp white bed linen with throw cushions" },
    ],
    sizeSqm: 38,
    maxGuests: 2,
    maxAdults: 2,
    beds: "1 king bed",
    view: "Wave lagoon",
    amenities: ["Furnished balcony", "Soaking tub", "Nespresso machine", "Bluetooth speaker", "Daily waterpark access"],
    pricePerNight: 9400,
    inventory: 24,
  },
  {
    id: "family-suite",
    name: "Family Suite",
    summary: "Room for everyone, with a bunk nook the kids will claim first.",
    description:
      "A separate bunk nook, two bathrooms and a lounge with a sofa bed. Includes four Express lanes passes per stay.",
    photos: [
      { id: "1689729771136-46e2ee831b83", alt: "Family room with two beds and a table" },
      { id: "1611892440504-42a792e24d32", alt: "Bright bedroom with garden view" },
    ],
    sizeSqm: 56,
    maxGuests: 5,
    maxAdults: 3,
    beds: "1 king bed, 1 bunk bed and a sofa bed",
    view: "Garden or pool",
    amenities: ["Bunk nook", "Two bathrooms", "Kitchenette", "Kids' welcome kit", "Daily waterpark access"],
    pricePerNight: 13500,
    inventory: 18,
    featured: true,
  },
  {
    id: "palm-crown-suite",
    name: "Palm Crown Suite",
    summary: "Top-floor suite with a living room and Horizon Lounge access.",
    description:
      "A corner suite with a separate living room, a dining area for four and access to the Horizon Lounge for breakfast and sunset canapés.",
    photos: [
      { id: "1781572725438-ac8c41476752", alt: "Modern bedroom with a large bed and garden view" },
      { id: "1770232274485-b35ee5092cbe", alt: "King bed with blue accents" },
    ],
    sizeSqm: 72,
    maxGuests: 4,
    maxAdults: 3,
    beds: "1 king bed and a sofa bed",
    view: "Sea and park",
    amenities: ["Separate living room", "Horizon Lounge access", "Butler service", "Twin vanities", "Daily waterpark access"],
    pricePerNight: 18500,
    inventory: 8,
  },
  {
    id: "poolside-villa",
    name: "Poolside Villa",
    summary: "A private villa with its own plunge pool, steps from the river.",
    description:
      "A thatched villa with a private plunge pool, an outdoor rain shower and a gate to the Lazy Palms River for early-morning floats.",
    photos: [
      { id: "1614506660579-c6c478e2f349", alt: "Thatched villa beside a private pool" },
      { id: "1596178067639-5c6e68aea6dc", alt: "Villa terrace with a long lap pool and palm trees" },
    ],
    sizeSqm: 95,
    maxGuests: 4,
    maxAdults: 4,
    beds: "1 king bed and 2 twin beds",
    view: "Private pool",
    amenities: ["Private plunge pool", "Outdoor rain shower", "Direct river gate", "Premier Cabana for one day", "Daily waterpark access"],
    pricePerNight: 21000,
    inventory: 6,
    featured: true,
  },
];

export const experiences: Experience[] = [
  {
    id: "cabanas",
    name: "Private Cabanas",
    kind: "cabana",
    summary: "Your own shaded base camp for the day.",
    description:
      "Four cabana styles, from a daybed for two to the Premier Cabana with its own host. Reserve a morning, an afternoon or the whole day.",
    photo: { id: "1774552803490-1c95b9020453", alt: "Curtained cabana beside the pool" },
    details: ["From ₱1,500 per half day", "2 to 10 guests", "Food served to your cabana"],
    cta: { label: "Reserve a cabana", to: "/booking?type=cabana" },
  },
  {
    id: "poolside-lounges",
    name: "Poolside Lounges",
    kind: "lounge",
    summary: "Quiet loungers, parasols and a drinks menu brought to you.",
    description:
      "Calm Cove and the Horizon terrace are set aside for slower days, with lounger service from 11:00 until sunset.",
    photo: { id: "1582719508461-905c673771fd", alt: "Wooden loungers on a deck facing the sea" },
    details: ["Lounger service 11:00–18:00", "Horizon terrace is 18+"],
  },
  {
    id: "tidewater-spa",
    name: "Tidewater Spa",
    kind: "spa",
    summary: "Massages, a cool plunge and a relaxation room for after the slides.",
    description:
      "Six treatment rooms, a steam room and a relaxation lounge. Treatments use coconut, calamansi and sea salt.",
    photo: { id: "1773924093206-9a433a14bb44", alt: "Relaxation lounge with loungers in soft daylight" },
    details: ["Open 10:00–21:00", "Guests 16+", "Reserve on arrival at the spa desk"],
  },
  {
    id: "family-recreation",
    name: "Family Recreation",
    kind: "family",
    summary: "Swim lessons, wave-pool games and evening movies by the water.",
    description:
      "A weekly programme of swim lessons for young children, wave-pool games and movie nights on the lagoon beach for resort guests.",
    photo: { id: "1790699589653-e192aa46fb7e", alt: "Two guests laughing in a pool near a slide" },
    details: ["Swim lessons for ages 4–10", "Movie nights Friday and Saturday", "Free for resort guests"],
  },
  {
    id: "sunset-deck",
    name: "Sunset Deck",
    kind: "wellness",
    summary: "Morning yoga and an unhurried golden hour.",
    description:
      "The western deck hosts sunrise yoga, then reopens at 17:00 for sunset with acoustic sets on weekends.",
    photo: { id: "1584132869994-873f9363a562", alt: "Wooden loungers on a deck above the water" },
    details: ["Yoga 07:00 daily", "Sunset sessions from 17:00"],
  },
];

export const diningVenues: DiningVenue[] = [
  {
    id: "coral-kitchen",
    name: "Coral Kitchen",
    style: "All-day dining · Filipino & Pacific",
    description:
      "An open-air kitchen under the palms serving island breakfasts, grilled seafood and family-style rice bowls.",
    photo: { id: "1766937754702-6c92a3804e1f", alt: "Outdoor dining tables set under palm trees" },
    hours: "07:00–22:00",
    location: "Resort plaza",
    priceLevel: 2,
    highlights: ["Breakfast buffet for resort guests", "Kinilaw and grilled catch of the day", "Kids' menu"],
    familyFriendly: true,
  },
  {
    id: "tide-and-lime",
    name: "Tide & Lime",
    style: "Poolside · Light plates & smoothies",
    description: "Poke bowls, wraps and fresh-fruit shakes beside the Great Wave Lagoon. Swimwear welcome.",
    photo: { id: "1792802142422-4b95837ff3ca", alt: "Sunlit dining area beside a swimming pool" },
    hours: "10:30–18:00",
    location: "Inside the waterpark",
    priceLevel: 1,
    highlights: ["Cabana delivery", "Mango and calamansi shakes", "Gluten-free options"],
    familyFriendly: true,
  },
  {
    id: "sandbar-grill",
    name: "Sandbar Grill",
    style: "Swim-up bar · Grill",
    description:
      "A thatched swim-up bar with burgers, skewers and frozen drinks. Order from the water or a shaded stool.",
    photo: { id: "1763380631462-12a2f528ff25", alt: "Outdoor bar with a thatched roof and stools" },
    hours: "11:00–19:00",
    location: "Lazy Palms River",
    priceLevel: 2,
    highlights: ["Swim-up service", "Grilled pork and chicken inasal skewers", "Mocktails for kids"],
    familyFriendly: true,
  },
  {
    id: "horizon-lounge",
    name: "Horizon Lounge",
    style: "Sunset bar · Cocktails & small plates",
    description:
      "Cocktails built on island fruit, small plates and the best sunset view on the property. Adults only after 18:00.",
    photo: { id: "1760926455212-d42b180ad602", alt: "Poolside bar at sunset with inflatable rings" },
    hours: "16:00–00:00",
    location: "Horizon terrace",
    priceLevel: 3,
    highlights: ["Sunset canapés for suite guests", "Pineapple and tamarind signatures", "Live acoustic sets on weekends"],
    familyFriendly: false,
  },
];

export const offers: Offer[] = [
  {
    id: "weekday-splash",
    title: "Weekday Splash",
    kind: "day-pass",
    summary: "15% off Day Passes and Express Day Passes from Monday to Thursday.",
    terms: ["Applied automatically to Monday–Thursday visit dates", "Not valid on public holidays (sample terms)"],
    photo: { id: "1781735562676-46df9b3bbf59", alt: "Water park with colourful slides and palm trees" },
    badge: "15% off",
    bookingParams: { type: "day-pass", ticket: "standard" },
    automaticRule: "15% off day passes for Monday–Thursday visits",
  },
  {
    id: "stay-longer",
    title: "Stay a Little Longer",
    kind: "stay",
    summary: "Stay three nights or more and save 10% on your room.",
    terms: ["Minimum 3 consecutive nights", "Applied automatically at checkout", "Waterpark access included every day"],
    photo: { id: "1596178067639-5c6e68aea6dc", alt: "Villa terrace with lap pool and palms" },
    badge: "Save 10%",
    bookingParams: { type: "stay", room: "poolside-villa", nights: "3" },
    automaticRule: "10% off rooms for stays of 3 nights or more",
  },
  {
    id: "family-getaway",
    title: "Family Getaway",
    kind: "stay",
    summary: "A Family Suite for two adults and three children, with Express lanes on us.",
    terms: ["Family Suite, up to 5 guests", "Express lanes passes for 4 included", "Kids' welcome kit"],
    photo: { id: "1790699591318-3e51966ea13c", alt: "Children playing in a splash zone" },
    badge: "Family favourite",
    bookingParams: { type: "stay", room: "family-suite", adults: "2", children: "3", nights: "2" },
  },
  {
    id: "cabana-celebration",
    title: "Cabana Celebration",
    kind: "cabana",
    summary: "Book a full-day Riverside Cabana and add a celebration set-up for birthdays.",
    terms: ["Full-day Riverside Cabana", "Add-on celebration set-up available in booking"],
    photo: { id: "1733253870394-d7feafd52891", alt: "Thatched cabana beside a pool" },
    badge: "Groups of 8",
    bookingParams: { type: "cabana", cabana: "riverside-cabana", slot: "full-day" },
  },
];

export const faqs: FaqItem[] = [
  {
    question: "Is waterpark access included with a resort stay?",
    answer:
      "Yes. Every room and villa includes waterpark access for all registered guests from check-in day until check-out day.",
  },
  {
    question: "Do children need a ticket?",
    answer:
      "Children aged 3–11 use a child ticket. Children under 3 enter free and do not need a ticket. Guests aged 12 and over use an adult ticket.",
  },
  {
    question: "What should we bring?",
    answer:
      "Swimwear, reef-safe sunscreen and a refillable bottle. Towels, life vests and tubes are available in the park; lockers can be added to your booking.",
  },
  {
    question: "What happens if it rains?",
    answer:
      "The park stays open in light rain. Slides close temporarily during lightning and reopen 30 minutes after the last strike.",
  },
  {
    question: "Can I cancel or change a booking?",
    answer:
      "Day passes and cabanas can be cancelled free of charge up to 48 hours before the visit date. Stays can be cancelled free of charge up to 72 hours before check-in. Manage bookings from My Bookings.",
  },
];
