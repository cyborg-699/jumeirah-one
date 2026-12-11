/* =========================================================
   Jumeirah Palms & Resort — front-end application (vanilla JS)
   Single-page site with hash routing:  #/  #/accommodations  #/booking ...
   No build step. Data is stored in Firebase, with localStorage as the offline fallback.
   ========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     1. CONFIGURATION  (edit these as management confirms things)
     --------------------------------------------------------- */
  var SITE = {
    name: "Jumeirah Palms & Resort",
    domain: "jumeirahpalms.co.ke",
    phone: "+254 713 299 299",
    phoneHref: "tel:+254713299299",
    whatsappNumber: "254713299299",
    email: "jumeirahpalmsreservation@gmail.com",
    address: "Mount Kenya Road, near Reef Hotel, 00100 Nyali, Mombasa, Kenya",
    defaultTitle: "Jumeirah Palms & Resort | Coastal Luxury in Nyali, Mombasa",
    defaultDescription: "Discover Jumeirah Palms & Resort in Nyali, Mombasa. Explore coastal serviced accommodation, elegant apartment spaces and the beauty of Kenya's Indian Ocean coastline."
  };

  var MAPS = {
    apiKey: "", // <-- paste your Google Maps JavaScript API key here (enable Maps JavaScript API + Geocoding API)
    verifiedCoordinates: null, // e.g. { lat: -4.0, lng: 39.7 } once management verifies the exact pin
    placeId: "",
    propertyQuery: "Jumeirah Palms Resort, Mount Kenya Road, Nyali, Mombasa, Kenya",
    defaultZoom: 18,
    landmarks: [
      { id: "nyali-beach", name: "Nyali Beach", query: "Nyali Beach, Mombasa, Kenya" },
      { id: "reef-hotel", name: "Reef Hotel", query: "Reef Hotel, Nyali, Mombasa, Kenya" },
      { id: "city-mall", name: "City Mall", query: "City Mall Nyali, Mombasa, Kenya" },
      { id: "nyali-centre", name: "Nyali Centre", query: "Nyali Centre, Mombasa, Kenya" },
      { id: "haller-park", name: "Haller Park", query: "Haller Park, Bamburi, Mombasa, Kenya" },
      { id: "mamba-village", name: "Mamba Village", query: "Mamba Village Centre, Nyali, Mombasa, Kenya" },
      { id: "moi-airport", name: "Moi International Airport", query: "Moi International Airport, Mombasa, Kenya" }
    ]
  };

  var USD_TO_KES = 129; // approximate exchange rate, editable

  var SEASON_CFG = {
    lowMonths: [1, 2, 3, 5, 9, 10],
    midMonths: [4, 6, 7, 8, 11],
    easterWindows: [
      { start: "2027-03-24", end: "2027-03-30" }, // Easter dates
      { start: "2028-04-12", end: "2028-04-18" }
    ],
    festiveWindows: [
      { start: "2026-12-15", end: "2027-01-05" }, // festive season
      { start: "2027-12-15", end: "2028-01-05" }
    ]
  };

  var ADD_ONS = {
    airportTransfer: { label: "Airport transfer", price: 4500, perNight: false, note: "Per booking, subject to arrangement" },
    breakfast: { label: "Breakfast", price: 1800, perNight: true, note: "Per room, per night" },
    lateCheckout: { label: "Late checkout", price: 3000, perNight: false, note: "Per booking, subject to availability" }
  };

  var DIRECT_RATE = 11500;
  var LONG_STAY = [
    { minNights: 28, percent: 20, label: "Monthly stay discount (20%)" },
    { minNights: 14, percent: 12, label: "Extended stay discount (12%)" },
    { minNights: 7, percent: 7, label: "Weekly stay discount (7%)" }
  ];
  var MAX_ROOMS = 4, MAX_ADULTS = 8, MAX_CHILDREN = 6;


  var SEASON_LABELS = { low: "Low season", mid: "Mid season", easter: "Easter", festive: "December festive" };
  var SEASON_CAL = [
    { season: "low", label: "Low season", period: "January to March, May, September to October" },
    { season: "mid", label: "Mid season", period: "April, June to August, November" },
    { season: "easter", label: "Easter", period: "Configurable Easter holiday dates" },
    { season: "festive", label: "December festive", period: "Configurable December holiday dates" }
  ];

  /* ---------------------------------------------------------
     2. IMAGES — property photography.
        Admins and the owner can replace any of these from the
        staff portal (Photos tab). Built-in defaults live here.
     --------------------------------------------------------- */
  function bs(id, k) { return "https://cf.bstatic.com/xdata/images/hotel/max1024x768/" + id + ".jpg?k=" + k + "&o="; }
  function ta(p) { return "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/" + p + "/caption.jpg?w=1400&h=-1&s=1"; }
  function ab(p) { return "https://a0.muscache.com/im/pictures/hosting/" + p + ".jpeg?im_w=1200"; }
  var AB = "Hosting-U3RheVN1cHBseUxpc3Rpbmc6MTM0OTk1MjA2OTM4NzE2MzczMA==/original/";
  var IMG_SRC = {
    b633438387: bs(633438387, "50c030a6fd531aaa862492c40c7564a8d03e7aa0959ae36b03214a0b54584514"),
    b630469837: bs(630469837, "e49085139d3143029ccb15c5981ff3cb02cb2913003afb95398a45b5d7dd8d4f"),
    b629050840: bs(629050840, "69cf993965a5413838bc33315f35c4530872740fb5cad4813ca077b0edd5cd25"),
    b629050267: bs(629050267, "f4e3e91fe81a955c33aff8951ed8abc6fa4a852f722d3e7c86026a048d534415"),
    b629050308: bs(629050308, "dc2a2db2578bbca1659e5f1216871c5330a72511f2259ebe7b90c030f64451aa"),
    b629050187: bs(629050187, "2a9d4d0899028bd946f1f14b8f42484dda765a773344d1288ed2d305f49ab4d8"),
    b629050278: bs(629050278, "8ba872fc185093c02f2878e8f38a78c66df73bf24ffaefd8531eb4a278e2c4c0"),
    b630470587: bs(630470587, "2e85a98f1b1ff666d51b97d1c0d2725b2499ac0a8ddac56cc8938b650c725dd0"),
    b630470440: bs(630470440, "66ecf6da7b61c7bc2b6652f69519f07f8bc5a77ae17d6624be65a5f88bffd8e6"),
    b630469606: bs(630469606, "54478fd906d0ad0c8df8c00a5e4c16c2af60a437378e56538e03e923b3bc7361"),
    b630469195: bs(630469195, "644ba3ef7045e40d5bc3a83b1f3f365d8ecf0932e0e461a22eff1bcc9651b16b"),
    b629050277: bs(629050277, "754e0443f71b90581b625c46fdfdd76ede640096de7fb470d6064468a4847db4"),
    b629050200: bs(629050200, "c887a2dc79bb98dd9b1544236d219ccb122cbc3eca10ef701c2f9b4066bf4b78"),
    b629050284: bs(629050284, "8a2a12857588e0c0fbb37e7a96a96a1c8f43f6c6abec6d6ea77b5614959027bd"),
    b629050298: bs(629050298, "af1feec8d3644575c6a1f5dd524dc4a99fd83df1f3653133408bb174b08083bf"),
    b629050303: bs(629050303, "83eb36a5615c0d88c49657da9fe2cb52a82b433486fb323d18e7eb212c200362"),
    b629050300: bs(629050300, "94d829b114034629679c9fdf50ddcd30dc3704cd8365b61809d01c0d8a495726"),
    b629050368: bs(629050368, "497fd7f019206295a9d64568c28177280bff528340882257ce539dd95d417672"),
    b629050384: bs(629050384, "e54d5c258ed15b1fbd6c88fc5280a84da74085f5d95a6b22d418ba1af0eb49c7"),
    b629050848: bs(629050848, "538099eed388b8e0a1c4a303f3406f4321342aba36adaca8f4a7011d0b616da2"),
    b633438022: bs(633438022, "e384d53a7b87be8a4b7096b38c444a4c9d6c78ec5bf1bc6ed2465885797f616d"),
    b633438023: bs(633438023, "b4b5f90f8700d0113e9ab7de0ca4bbf39e7cc67b436eb75587559fba9a0ff935"),
    b633438015: bs(633438015, "97564211f707b2279a29779b3b509e4d0c9e8084a193fa73557a55073e81afaa"),
    b633438010: bs(633438010, "3837f51aa6482c118a6ae604eaadcea2edd5fcd092bb649f31c56e371b404e8d"),
    b633438334: bs(633438334, "f9d4dec1d35614cd63bd9ab9f9dec2ffd4b203866b3c0420564b9558f6590548"),
    b633438009: bs(633438009, "1122c88011605c0d057265c4b540075d9239fba67e95d35a074ab293a66fb486"),
    b633438208: bs(633438208, "fe89f281ef92b40fef77b46a32fbf2f458e7c1875a92a33815f41ca25637e77c"),
    b623768912: bs(623768912, "eedca7d3434a8415864012db2ab246a1d650c072c75f575e5de67ed6706bf23d"),
    b716964626: bs(716964626, "bb592e3fb809350b15f3818fb08e6ad47de3ff4703187c01d6fc018c385ba841"),
    b716966088: bs(716966088, "f6479b62f9c82cc12e82cd2efc559fa91a4d0449b3b206d709a601c4b1690c0a"),
    t21: ta("34/c7/ad/21"), t20: ta("34/c7/ad/20"), t22: ta("34/c7/ad/22"), t23: ta("34/c7/ad/23"),
    t1f: ta("34/c7/ad/1f"), t1c: ta("34/c7/ad/1c"), t1b: ta("2e/92/77/1b"), t2e1f: ta("2e/92/77/1f"),
    t2e20: ta("2e/92/77/20"), t2e21: ta("2e/92/77/21"), t2e1e: ta("2e/92/77/1e"), t2e24: ta("2e/92/77/24"),
    t2e18: ta("2e/92/77/18"), t2e1c: ta("2e/92/77/1c"), t46: ta("30/50/33/46"), t48: ta("30/50/33/48"),
    aHero: ab(AB + "ebfb5298-45b1-47a8-b601-42c48f2c7d93"), aLiving: ab(AB + "c3e3a001-a823-4cc2-8bab-ad3779b85dfb"),
    aView: ab(AB + "2a0b3d6d-5640-48da-ad86-7d42697fee57"), aKitchen: ab(AB + "3f3733d3-6214-4fb6-970e-fab8509b9dc4"),
    aBalcony: ab(AB + "4ea98303-6447-4348-bfc3-3e1d51d60dd0"), aBed1: ab(AB + "5cc0023f-3365-4e63-82b9-41b7045c3542"),
    aBed2: ab("Hosting-1349952069387163730/original/98c3b2e1-e736-4e3c-a279-5f62870e98f6"), aBed3: ab(AB + "deb7d984-9f45-4ac8-8889-4a67e3cecba3")
  };

  // Named photo slots used across the pages. Each can be replaced from the Photos tab.
  var PHOTO_SLOTS = [
    ["hero-property", "Home page, first image", "t21"],
    ["exterior", "The resort", "b630469837"],
    ["pool", "Pool deck", "t46"],
    ["ocean-view", "Ocean view", "t1b"],
    ["studio", "Studio", "b630470587"],
    ["living", "Living area", "b633438387"],
    ["bedroom", "Bedroom", "aBed1"],
    ["kitchen", "Kitchen", "aKitchen"],
    ["dining", "Dining", "aLiving"],
    ["penthouse", "Penthouse", "aHero"],
    ["garden", "Outdoor spaces", "t20"],
    ["drone", "Resort grounds", "t23"],
    ["hero-coast", "Page headers", "t2e1f"],
    ["nyali-beach-palms", "Beachfront", "t22"],
    ["nyali-beach-2022", "Shoreline", "t2e20"],
    ["nyali-fishing-boat", "Sea and sky", "t1f"]
  ];
  var PHOTO_DEFAULTS = {}, PHOTOS = {};
  PHOTO_SLOTS.forEach(function (p) { PHOTO_DEFAULTS[p[0]] = IMG_SRC[p[2]]; PHOTOS[p[0]] = { file: IMG_SRC[p[2]], alt: "Jumeirah Palms Resort, " + p[1].toLowerCase() }; });
  function photoSrc(slot) { var p = PHOTOS[slot]; return (p && p.file) || ""; }
  function photoAlt(slot, label) { var p = PHOTOS[slot]; return label || (p && p.alt) || "Jumeirah Palms Resort"; }
  function isPlaceholder() { return false; }

  /* ---------------------------------------------------------
     3. CONTENT DATA
     --------------------------------------------------------- */
  var CONTENT = {
    heroHeadline: "Where the Indian Ocean meets effortless luxury.",
    heroSubtext: "Discover Jumeirah Palms & Resort, where elegant serviced residences meet the beauty and warmth of the Kenyan coast.",
    introHeadline: "A coastal sanctuary designed around your comfort.",
    introBody: "Jumeirah Palms & Resort is a beachfront hospitality and serviced-apartment address in Nyali, Mombasa. Fully furnished residences, an unhurried coastal rhythm and the warmth of Swahili hospitality come together in a place made for both short escapes and longer stays.",
    aboutTitle: "About Jumeirah Palms & Resort",
    aboutBody: "Set in Nyali on the Kenyan coast, Jumeirah Palms & Resort pairs modern architecture with the easy elegance of the Indian Ocean. Our serviced residences are designed for travellers who want space, privacy and thoughtful comfort, from weekend guests to corporate and relocating professionals.",
    finalCtaHeadline: "Your coastal escape starts here.",
    directBenefits: [
      "Our best rate per night when you book direct",
      "Resident offers for Kenya-based guests",
      "Promotional accommodation packages",
      "Book directly via WhatsApp or the reservations email"
    ],
    corporateBenefits: [
      "Monthly accommodation rates",
      "Housekeeping arrangements",
      "Utilities where included",
      "Wi-Fi where available",
      "Extended-stay discounts"
    ]
  };

  var STANDARD_RATES = { low: 13500, mid: 16000, easter: 16500, festive: 22000 };
  function im(name, alt) { return { ref: "slot:" + name, src: photoSrc(name), alt: photoAlt(name, alt) }; }
  function ix(key, alt) { return { ref: IMG_SRC[key], src: IMG_SRC[key], alt: alt }; }

  var ACCOMMODATIONS = [
    {
      id: "studio-pool-ocean-view", name: "Studio Pool & Ocean View", tagline: "Open-plan luxury with a private balcony",
      description: "Open-plan luxury accommodation with a private balcony, kitchenette and pool and Indian Ocean views.",
      longDescription: "An open-plan studio designed for effortless coastal living. The living and sleeping areas flow together beneath a private balcony, with a kitchenette for light meals and views across the pool towards the Indian Ocean. Ideal for couples and solo travellers who want a refined base in Nyali.",
      filters: ["ocean-view", "pool-ocean-view"],
      images: [im("studio", "Studio interior"), im("ocean-view", "Studio balcony view"), im("pool", "Pool view"), ix("b630470440", "Studio details"), ix("b629050187", "Studio bathroom")],
      sizeLabel: "Studio with balcony", bedrooms: "Studio (open plan)", bathrooms: "1, walk-in shower", beds: "Sleeps 2",
      capacity: 2, capacityLabel: "Up to 2 guests",
      amenities: ["Private balcony", "Kitchenette", "Pool & ocean views", "Open-plan living"],
      rates: STANDARD_RATES, visible: true, needsConfirmation: false
    },
    {
      id: "one-bedroom-pool-ocean-deluxe", name: "One-Bedroom Pool & Ocean View, Deluxe", tagline: "Separate bedroom, full kitchen, panoramic balcony",
      description: "Separate bedroom and lounge, full kitchen and panoramic pool and sea balcony.",
      longDescription: "A deluxe one-bedroom residence with a separate bedroom and a generous lounge. A full kitchen supports longer stays, while the panoramic balcony frames the pool and the sea. A natural fit for couples, small families and corporate guests.",
      filters: ["ocean-view", "pool-ocean-view"],
      images: [ix("b629050267", "Oceanfront one-bedroom residence"), ix("b629050840", "Deluxe lounge"), ix("b629050278", "Deluxe bedroom"), im("ocean-view", "Panoramic balcony"), ix("b630469606", "Kitchen")],
      sizeLabel: "95 m²", bedrooms: "1 bedroom + lounge", bathrooms: "1, walk-in shower", beds: "Sleeps 2 adults, up to 2 children",
      capacity: 4, capacityLabel: "2 adults + 2 children",
      amenities: ["Full kitchen", "Separate lounge", "Panoramic pool & sea balcony", "Fully furnished"],
      rates: STANDARD_RATES, visible: true, needsConfirmation: false
    },
    {
      id: "one-bedroom-ocean-standard", name: "One-Bedroom Ocean View, Standard", tagline: "Contemporary coastal interiors",
      description: "Contemporary coastal interiors, balcony, kitchenette and pool access.",
      longDescription: "A calm, contemporary one-bedroom apartment with coastal interiors, a balcony facing the ocean side, a kitchenette and pool access. A comfortable choice for short getaways and longer stays alike.",
      filters: ["ocean-view"],
      images: [im("living", "Standard lounge"), ix("b629050308", "Standard bedroom"), ix("b630469195", "Kitchenette"), ix("b629050277", "Bathroom"), im("ocean-view", "Ocean-view balcony")],
      sizeLabel: "95 m²", bedrooms: "1 bedroom", bathrooms: "1, walk-in shower", beds: "Sleeps 2 adults, up to 2 children",
      capacity: 4, capacityLabel: "2 adults + 2 children",
      amenities: ["Balcony", "Kitchenette", "Pool access", "Coastal interiors"],
      rates: STANDARD_RATES, visible: true, needsConfirmation: false
    },
    {
      id: "executive-penthouse-suite", name: "Executive Multi-Bedroom Penthouse Suite", tagline: "Space for families and groups",
      description: "Executive multi-bedroom accommodation suitable for families and groups.",
      longDescription: "Our most spacious offering: an executive penthouse with three en-suite bedrooms, rainfall showers and private balconies, a fully equipped chef's kitchen with coffee machine, a 75-inch Smart TV with streaming and a washing machine. Direct beach access, two free parking spaces and the resort pool and gym are included. Sleeps up to eight.",
      filters: ["multi-bedroom", "ocean-view"],
      images: [im("penthouse", "Penthouse living area"), ix("aView", "Penthouse ocean view"), im("kitchen", "Chef's kitchen"), ix("aBed1", "Primary suite"), ix("aBed2", "Second suite"), ix("aBed3", "Third bedroom"), ix("aBalcony", "Private balcony")],
      sizeLabel: "Up to 3,650 sq ft", bedrooms: "3 en-suite bedrooms", bathrooms: "3.5", beds: "2 king beds, 2 queen beds",
      capacity: 8, capacityLabel: "Up to 8 guests",
      amenities: ["75-inch Smart TV", "Washing machine", "Chef's kitchen", "Multiple bedrooms", "Suitable for groups"],
      rates: { low: 28000, mid: 28000, easter: 28000, festive: 28000 }, customQuotation: true, visible: true, needsConfirmation: false
    }
  ];

  var FILTERS = [
    { id: "all", label: "All Units" },
    { id: "ocean-view", label: "Ocean View" },
    { id: "pool-ocean-view", label: "Pool & Ocean View" },
    { id: "multi-bedroom", label: "Multi-Bedroom Suites" }
  ];

  var AMENITIES = [
    { id: "pool", title: "Oceanfront Pool & Sun Terrace", icon: "waves", image: "pool", size: "large", verified: false,
      description: "A resort-style pool and sun terrace with advertised views towards the Indian Ocean, made for slow mornings and golden afternoons.",
      items: ["Swimming pool", "Sun loungers", "Ocean views", "Relaxation areas"] },
    { id: "dining", title: "Coastal Dining & Beach Bar", icon: "utensils", image: "dining", size: "wide", verified: false,
      description: "Coastal dining with Swahili cuisine, fresh seafood, grilled platters and sunset refreshments.",
      items: ["Swahili cuisine", "Seafood", "Grilled platters", "Sunset refreshments"] },
    { id: "wellness", title: "Wellness & Recreation", icon: "leaf", image: "garden", size: "tall", verified: false,
      description: "A gym and fitness area, tropical gardens and coastal excursions arranged on request.",
      items: ["Fitness facilities", "Tropical gardens", "Jet skiing", "Camel rides", "Excursion arrangements"] },
    { id: "convenience", title: "Convenience", icon: "shield", image: "exterior", size: "regular", verified: false,
      description: "Everyday conveniences for a worry-free stay: parking, security, transfers on arrangement and accessibility.",
      items: ["Secure parking", "Security", "Airport transfers (subject to arrangement)", "Accessibility"] }
  ];

  var GALLERY_CATS = ["Residences", "Resort & pool", "Ocean views", "Penthouse", "Dining"];
  /* Add your own photos here: ["https://…/photo.jpg", "Residences", "Caption"] (categories: Residences, Resort & pool, Ocean views, Penthouse, Dining) */
  var EXTRA_GALLERY = [];
  var GALLERY_DEFAULTS = [
    ["t21", "Resort & pool", "Pool deck facing the Indian Ocean"], ["t46", "Resort & pool", "Pool and sun loungers"],
    ["t1b", "Ocean views", "Balcony with an ocean outlook"], ["b630469837", "Resort & pool", "The resort, Nyali"],
    ["b633438387", "Residences", "Apartment with balcony"], ["b629050267", "Residences", "Oceanfront one-bedroom residence"],
    ["b629050187", "Residences", "Bathroom"], ["t20", "Resort & pool", "Outdoor terrace"],
    ["t22", "Ocean views", "Beachfront at Jumeirah Palms"], ["b629050840", "Residences", "Living area"],
    ["b629050308", "Residences", "Bedroom"], ["b629050278", "Residences", "Bedroom with fresh linen"],
    ["t2e1f", "Ocean views", "Sea view from the residences"], ["b630470587", "Residences", "Lounge"],
    ["b630470440", "Residences", "Residence interior"], ["b630469606", "Residences", "Kitchen"],
    ["t23", "Resort & pool", "Resort grounds"], ["b630469195", "Residences", "Kitchenette"],
    ["b629050277", "Residences", "Bathroom"], ["b629050200", "Residences", "Residence details"],
    ["t2e20", "Ocean views", "The Nyali shoreline"], ["b629050284", "Residences", "Dining corner"],
    ["b629050298", "Residences", "Bedroom"], ["b629050303", "Residences", "Living room"],
    ["t1f", "Resort & pool", "Pool at dusk"], ["b629050300", "Residences", "Residence interior"],
    ["b629050368", "Residences", "Balcony seating"], ["b629050384", "Residences", "Bathroom"],
    ["t1c", "Resort & pool", "Poolside"], ["b629050848", "Residences", "Bedroom"],
    ["b633438022", "Residences", "Living area"], ["b633438023", "Residences", "Bedroom"],
    ["t2e21", "Ocean views", "Ocean from the deck"], ["b633438015", "Residences", "Kitchen"],
    ["b633438010", "Residences", "Residence interior"], ["b633438334", "Residences", "Balcony"],
    ["b633438009", "Residences", "Bathroom"], ["b633438208", "Residences", "Residence details"],
    ["t2e1e", "Resort & pool", "Resort walkway"], ["b623768912", "Residences", "Residence interior"],
    ["b716964626", "Residences", "Living area"], ["b716966088", "Residences", "Bedroom"],
    ["t2e24", "Ocean views", "Coastline view"], ["t2e18", "Resort & pool", "Resort at night"],
    ["t2e1c", "Resort & pool", "Pool terrace"], ["t48", "Resort & pool", "Pool deck"],
    ["aHero", "Penthouse", "Penthouse living room"], ["aView", "Penthouse", "Penthouse ocean view"],
    ["aKitchen", "Penthouse", "Penthouse kitchen"], ["aBalcony", "Penthouse", "Penthouse balcony"],
    ["aBed1", "Penthouse", "Penthouse primary suite"], ["aBed2", "Penthouse", "Penthouse second suite"],
    ["aBed3", "Penthouse", "Penthouse third bedroom"], ["aLiving", "Dining", "Dining and living space"]
  ].concat(EXTRA_GALLERY).map(function (g, i) { return { id: "g-" + (IMG_SRC[g[0]] ? g[0] : "u" + i), ref: IMG_SRC[g[0]] || g[0], category: g[1], alt: g[2], aspect: i % 5 === 1 ? "portrait" : "landscape", builtIn: true }; });
  var GALLERY = []; // rebuilt by rebuildGallery() from defaults + management changes

  var FAQS = [
    { id: "f1", q: "What time is check-in?", a: "Check-in is from 12:00 PM." },
    { id: "f2", q: "What time is checkout?", a: "Checkout is between 10:00 AM and 11:00 AM. Late checkout may be arranged subject to availability." },
    { id: "f3", q: "Is there a security deposit?", a: "A refundable security deposit applies, subject to confirmed policy. Management will confirm the amount and refund terms at booking." },
    { id: "f4", q: "Are children allowed?", a: "Yes. Children are welcome, and our one-bedroom residences take up to two children. Tell us your group size and we will recommend the right unit." },
    { id: "f5", q: "Are pets permitted?", a: "Please contact us before travelling with a pet so we can advise." },
    { id: "f6", q: "Is parking available?", a: "Yes. Free private parking is available on site." },
    { id: "f7", q: "Is Wi-Fi available?", a: "Yes. Free Wi-Fi is available in all areas." },
    { id: "f8", q: "Are airport transfers available?", a: "Airport transfers are subject to arrangement. Contact us with your flight details and we will advise on availability and cost." },
    { id: "f9", q: "What is the cancellation policy?", a: "Cancellation terms depend on your dates and rate. The reservations team will share them with your confirmation." },
    { id: "f10", q: "Can I reserve using WhatsApp?", a: "Yes. You can send a reservation enquiry on WhatsApp at +254 713 299 299. Reservations are only confirmed once the resort replies to you directly." },
    { id: "f11", q: "Are long-stay arrangements available?", a: "Yes. Monthly accommodation rates, housekeeping arrangements and extended-stay discounts are offered for corporate and relocating guests. Terms are confirmed on enquiry." },
    { id: "f12", q: "Are parties permitted?", a: "No. A no-parties policy applies at Jumeirah Palms & Resort." }
  ];
  var POLICY = { checkIn: "From 12:00 PM", checkOut: "10:00 AM to 11:00 AM", parties: "Not permitted", deposit: "Refundable, subject to confirmed policy", transfers: "Subject to arrangement" };

  // Only genuine, management-approved reviews may go here. None supplied yet, so none are shown.
  var TESTIMONIALS = []; // { id, quote, displayName, rating, date: "YYYY-MM-DD", source, approved: true }

  /* ---------------------------------------------------------
     4. UTILITIES
     --------------------------------------------------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var ICONS = {
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    bed: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    "message-square": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    "bar-chart": '<path d="M3 3v18h18"/><path d="M8 17V9"/><path d="M13 17V5"/><path d="M18 17v-6"/>',
    layout: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
    sliders: '<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
    receipt: '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 1 .7V2l-3 2-3-2-3 2-3-2-3 2Z"/><path d="M8 8h8"/><path d="M8 12h8"/>',
    "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    "message-circle": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    "map-pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    "calendar-check": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    anchor: '<path d="M12 22V8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><circle cx="12" cy="5" r="3"/>',
    armchair: '<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M5 18v2"/><path d="M19 18v2"/>',
    building: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    maximize: '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    bath: '<path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><line x1="10" x2="8" y1="5" y2="7"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="7" x2="7" y1="19" y2="21"/><line x1="17" x2="17" y1="19" y2="21"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    "check-circle": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    percent: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m15 9-6 6"/><path d="M9 9h.01"/><path d="M15 15h.01"/>',
    briefcase: '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    waves: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    "arrow-up-right": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    quote: '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    navigation: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    expand: '<path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/>',
    shrink: '<path d="m15 15 6 6m-6-6v4.8m0-4.8h4.8"/><path d="M9 19.8V15m0 0H4.2M9 15l-6 6"/><path d="M15 4.2V9m0 0h4.8M15 9l6-6"/><path d="M9 4.2V9m0 0H4.2M9 9 3 3"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    "calendar-days": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    images: '<path d="M18 22H4a2 2 0 0 1-2-2V6"/><path d="m22 13-1.3-1.3a2.4 2.4 0 0 0-3.4 0L12 17"/><circle cx="12" cy="8" r="2"/><rect width="16" height="16" x="6" y="2" rx="2"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    "eye-off": '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
    whatsapp: '<path d="M3 21l1.65-4.5A8.5 8.5 0 1 1 8 19.6Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.3-1.9-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-1.9Z"/>'
  };
  function icon(name, extra) {
    return '<svg class="icon ' + (extra || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  function logoMark() {
    return '<svg class="mark" viewBox="0 0 64 64" fill="none" role="img" aria-label="Jumeirah Palms emblem" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M9 58V31a23 23 0 0 1 46 0v27" stroke-width="2.6"/><path d="M32 42c0.4-5 1.4-9.5 3-14" stroke-width="2.2"/>' +
      '<g stroke-width="1.9"><path d="M35 28c-4-6-10-7-15-4 5-0.5 9 1 12.5 4.5"/><path d="M35 28c4-6 10-7 15-4-5-0.5-9 1-12.5 4.5"/><path d="M35 28c-1-6 1-11 5-14-1.5 4.5-1.8 8.5-1 12"/><path d="M35 28c-3-5-3-10-1-15 0.5 4.5 2 8 3 11"/><path d="M35 28c-6-1-10 1-12 5 3.5-2.5 7-3.5 10.5-3"/></g>' +
      '<g stroke-width="2"><path d="M15 45q4.5-4 9 0t9 0 9 0 7-2"/><path d="M15 50.5q4.5-4 9 0t9 0 9 0 7-2"/><path d="M15 56q4.5-4 9 0t9 0 9 0 7-2"/></g></svg>';
  }
  function logo(variant) {
    return '<span class="logo ' + (variant || "") + '">' + logoMark() + '<span class="word"><b>Jumeirah Palms</b><i>&amp; Resort · Nyali</i></span></span>';
  }

  /* ---- dates ---- */
  function pad(n) { return String(n).padStart(2, "0"); }
  function parseISO(v) { var p = v.split("-").map(Number); return new Date(p[0], (p[1] || 1) - 1, p[2] || 1); }
  function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function todayISO() { return toISO(new Date()); }
  function addDays(v, n) { var d = parseISO(v); d.setDate(d.getDate() + n); return toISO(d); }
  function nightsBetween(a, b) {
    if (!a || !b) return 0;
    var diff = Math.round((parseISO(b) - parseISO(a)) / 86400000);
    return diff > 0 ? diff : 0;
  }
  function eachNight(a, b) { var n = nightsBetween(a, b), out = []; for (var i = 0; i < n; i++) out.push(addDays(a, i)); return out; }
  function formatDate(v, opts) {
    if (!v) return "";
    return parseISO(v).toLocaleDateString("en-GB", opts || { day: "numeric", month: "short", year: "numeric" });
  }
  function validateStay(ci, co) {
    if (!ci) return "Please select a check-in date.";
    if (!co) return "Please select a check-out date.";
    if (ci < todayISO()) return "Check-in cannot be in the past.";
    if (co <= ci) return "Check-out must be after check-in.";
    if (nightsBetween(ci, co) > 180) return "Stays longer than 180 nights need a custom enquiry.";
    return null;
  }

  /* ---- pricing ---- */
  function inWindow(date, wins) { return wins.some(function (w) { return date >= w.start && date <= w.end; }); }
  function seasonForDate(date) {
    if (inWindow(date, SEASON_CFG.festiveWindows)) return "festive";
    if (inWindow(date, SEASON_CFG.easterWindows)) return "easter";
    var m = parseISO(date).getMonth() + 1;
    if (SEASON_CFG.midMonths.indexOf(m) > -1) return "mid";
    if (SEASON_CFG.lowMonths.indexOf(m) > -1) return "low";
    return "mid";
  }
  function calculateBreakdown(o) {
    var nights = nightsBetween(o.checkIn, o.checkOut);
    var nightly = eachNight(o.checkIn, o.checkOut).map(function (date) {
      var season = seasonForDate(date);
      return { date: date, season: season, rate: o.rates[season] };
    });
    var perRoom = nightly.reduce(function (s, n) { return s + n.rate; }, 0);
    var roomSubtotal = perRoom * o.rooms;
    var lines = [];
    if (nights > 0) {
      var a = o.addOns;
      if (a.airportTransfer) lines.push({ label: ADD_ONS.airportTransfer.label, amount: ADD_ONS.airportTransfer.price });
      if (a.breakfast) lines.push({ label: ADD_ONS.breakfast.label + " (" + nights + " night" + (nights > 1 ? "s" : "") + " x " + o.rooms + " room" + (o.rooms > 1 ? "s" : "") + ")", amount: ADD_ONS.breakfast.price * nights * o.rooms });
      if (a.lateCheckout) lines.push({ label: ADD_ONS.lateCheckout.label, amount: ADD_ONS.lateCheckout.price });
    }
    var addOnsTotal = lines.reduce(function (s, l) { return s + l.amount; }, 0);
    var tier = null;
    for (var i = 0; i < LONG_STAY.length; i++) { if (nights >= LONG_STAY[i].minNights) { tier = LONG_STAY[i]; break; } }
    var discount = tier ? Math.round(roomSubtotal * (tier.percent / 100)) : 0;
    return { nights: nights, nightly: nightly, roomSubtotal: roomSubtotal, addOnsTotal: addOnsTotal, addOnLines: lines, discount: discount, discountLabel: tier && tier.label, total: Math.max(0, roomSubtotal + addOnsTotal - discount) };
  }
  function groupNights(nightly) {
    var map = {}, order = [];
    nightly.forEach(function (n) {
      var k = n.season + "-" + n.rate;
      if (map[k]) map[k].nights++; else { map[k] = { season: n.season, nights: 1, rate: n.rate }; order.push(k); }
    });
    return order.map(function (k) { return map[k]; });
  }
  function lowestRate(r) { return Math.min(r.low, r.mid, r.easter, r.festive); }

  /* ---- money ---- */
  function fmt(kes) {
    if (S.currency === "KES") return "KES " + Math.round(kes).toLocaleString("en-KE");
    return "USD " + (kes / USD_TO_KES).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  /* ---- validation ---- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;
  function validateGuest(v) {
    var e = {};
    if (v.fullName.trim().length < 2) e.fullName = "Please enter your full name.";
    if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
    if (!PHONE_RE.test(v.phone.trim())) e.phone = "Please enter a valid phone number.";
    if (v.whatsapp.trim() && !PHONE_RE.test(v.whatsapp.trim())) e.whatsapp = "Please enter a valid WhatsApp number.";
    if (v.country.trim().length < 2) e.country = "Please enter your country.";
    if (v.specialRequests.length > 600) e.specialRequests = "Please keep special requests under 600 characters.";
    return e;
  }
  function validateContact(v) {
    var e = {};
    if (v.name.trim().length < 2) e.name = "Please enter your name.";
    if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
    if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) e.phone = "Please enter a valid phone number.";
    if (v.message.trim().length < 10) e.message = "Please write at least 10 characters.";
    return e;
  }
  function hasKeys(o) { return Object.keys(o).length > 0; }

  /* ---- whatsapp / maps links ---- */
  var DEFAULT_WA = "Hello Jumeirah Palms & Resort. I would like to enquire about accommodation and availability.";
  function waUrl(msg) { return "https://wa.me/" + SITE.whatsappNumber + "?text=" + encodeURIComponent(msg || DEFAULT_WA); }
  function bookingWaMessage(i) {
    var l = ["Hello Jumeirah Palms & Resort. I would like to enquire about a stay."];
    if (i.accName) l.push("Accommodation: " + i.accName);
    if (i.checkIn) l.push("Check-in: " + formatDate(i.checkIn));
    if (i.checkOut) l.push("Check-out: " + formatDate(i.checkOut));
    if (i.adults !== undefined) l.push("Guests: " + i.adults + " adult" + (i.adults === 1 ? "" : "s") + (i.children ? ", " + i.children + " child" + (i.children === 1 ? "" : "ren") : ""));
    if (i.price) l.push("Estimated price (website estimate, not confirmed): " + i.price);
    if (i.reference) l.push("Reference: " + i.reference);
    l.push("Please confirm availability and the final rate.");
    return l.join("\n");
  }
  function mapDest() { var c = MAPS.verifiedCoordinates; return c ? c.lat + "," + c.lng : MAPS.propertyQuery; }
  function exploreUrl() {
    var b = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapDest());
    return MAPS.placeId ? b + "&query_place_id=" + encodeURIComponent(MAPS.placeId) : b;
  }
  function directionsUrl() {
    var b = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(mapDest());
    return MAPS.placeId ? b + "&destination_place_id=" + encodeURIComponent(MAPS.placeId) : b;
  }
  function landmarkUrl(q) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); }

  /* ---- storage ---- */
  var PREFIX = "jpr:v1:";
  function readLocal(k, seed) { try { var r = localStorage.getItem(PREFIX + k); return r ? JSON.parse(r) : seed; } catch (e) { return seed; } }
  function writeLocal(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  /* ---------------------------------------------------------
     DATA LAYER — the ONLY place that reads/writes bookings & enquiries.
     • Cloud mode: Firebase (Firestore) through the window.JPFB bridge (see the
       <script type="module"> block in index.html).
     • Local mode: localStorage fallback when Firebase cannot load (e.g. offline).
     --------------------------------------------------------- */
  var ROLE_RANK = { staff: 1, admin: 2, owner: 3 };
  function fbReady() { return !!(window.JPFB && window.JPFB.ready); }
  function withTimeout(p, ms) {
    return new Promise(function (res, rej) { var t = setTimeout(function () { rej(new Error("timeout")); }, ms); p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); }); });
  }
  var Data = (function () {
    var listeners = [], bc = null, cloudOn = false, cache = { b: [], e: [], u: [], a: [], r: [] }, unsubs = [];
    try { bc = new BroadcastChannel("jpr-sync"); bc.onmessage = function () { emit(); }; } catch (e) { bc = null; }
    function emit() { listeners.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); }
    window.addEventListener("storage", function (e) { if (e.key && e.key.indexOf(PREFIX) === 0) emit(); });
    function touch() { if (bc) { try { bc.postMessage(1); } catch (e) { /* ignore */ } } emit(); }
    function patchIn(key, idKey, id, patch) {
      var all = readLocal(key, []);
      all = all.map(function (x) { return x[idKey] === id ? Object.assign({}, x, patch) : x; });
      writeLocal(key, all); touch();
    }
    function localAdd(key, item) { var a = readLocal(key, []); a.unshift(item); writeLocal(key, a); touch(); }
    function fail(msg) { return function (err) { toast(msg + (err && err.code ? " (" + err.code + ")" : "")); }; }
    return {
      live: function () { return cloudOn; },
      startCloud: function (rank) {
        if (cloudOn || !fbReady()) return; cloudOn = true; var f = window.JPFB;
        var onErr = function (err) { toast("Live data error: " + ((err && (err.code || err.message)) || "unknown")); };
        unsubs.push(f.subscribeBookings(function (l) { cache.b = l; emit(); }, onErr));
        unsubs.push(f.subscribeEnquiries(function (l) { cache.e = l; emit(); }, onErr));
        if (rank >= 2) {
          unsubs.push(f.subscribeUsers(function (l) { cache.u = l; emit(); }, onErr));
          unsubs.push(f.subscribeActivity(function (l) { cache.a = l; emit(); }, onErr));
          unsubs.push(f.subscribeTeamRequests(function (l) { cache.r = l; emit(); }, onErr));
        }
      },
      stopCloud: function () { unsubs.forEach(function (u) { try { u(); } catch (e) { /* ignore */ } }); unsubs = []; cloudOn = false; cache = { b: [], e: [], u: [], a: [], r: [] }; },
      listBookings: function () { return cloudOn ? cache.b : readLocal("bookings", []); },
      listEnquiries: function () { return cloudOn ? cache.e : readLocal("enquiries", []); },
      listUsers: function () { return cache.u; },
      listActivity: function () { return cloudOn ? cache.a : readLocal("activity", []); },
      listTeamRequests: function () { return cloudOn ? cache.r : []; },
      // returns Promise<{sent:boolean, mode:"cloud"|"local"}>
      addBooking: function (b) {
        writeLocal("last-booking-request", b);
        if (fbReady()) {
          return withTimeout(window.JPFB.createBooking(b), 10000).then(function () { return { sent: true, mode: "cloud" }; })
            .catch(function () { localAdd("bookings", b); return { sent: false, mode: "cloud" }; });
        }
        localAdd("bookings", b); return Promise.resolve({ sent: false, mode: "local" });
      },
      updateBooking: function (ref, patch) {
        if (cloudOn) return window.JPFB.updateBooking(ref, patch).catch(fail("Could not save the change"));
        patchIn("bookings", "reference", ref, patch); return Promise.resolve();
      },
      addEnquiry: function (e) {
        if (fbReady()) {
          return withTimeout(window.JPFB.createEnquiry(e), 10000).then(function () { return { sent: true, mode: "cloud" }; })
            .catch(function () { localAdd("enquiries", e); return { sent: false, mode: "cloud" }; });
        }
        localAdd("enquiries", e); return Promise.resolve({ sent: false, mode: "local" });
      },
      updateEnquiry: function (id, patch) {
        if (cloudOn) return window.JPFB.updateEnquiry(id, patch).catch(fail("Could not save the change"));
        patchIn("enquiries", "id", id, patch); return Promise.resolve();
      },
      logActivity: function (entry) {
        if (cloudOn) { window.JPFB.logActivity(entry).catch(function () { /* non-critical */ }); return; }
        var a = readLocal("activity", []); a.unshift(entry); writeLocal("activity", a.slice(0, 200)); touch();
      },
      subscribe: function (f) { listeners.push(f); }
    };
  })();

  /* ---------------------------------------------------------
     5. STATE
     --------------------------------------------------------- */
  function emptyDraft() {
    return {
      accommodationId: "", checkIn: "", checkOut: "", adults: 2, children: 0, rooms: 1,
      addOns: { airportTransfer: false, breakfast: false, lateCheckout: false },
      guest: { fullName: "", email: "", phone: "", whatsapp: "", country: "Kenya", specialRequests: "" }
    };
  }
  var S = {
    currency: readLocal("currency", "KES") === "USD" ? "USD" : "KES",
    draft: emptyDraft(),
    search: { checkIn: "", checkOut: "", adults: 2, children: 0, type: "all", error: null, results: null },
    est: { accId: "", checkIn: "", checkOut: "", adults: 2, children: 0 },
    filter: "all", galCat: "All", lb: null, faqOpen: "f1",
    step: 0, stayError: null, guestErrors: {}, busy: false,
    contact: { v: { name: "", email: "", phone: "", message: "" }, e: {}, done: false },
    guest: { mode: "login", email: "", password: "", name: "", phone: "", whatsapp: "", country: "Kenya", err: null, busy: false, profile: null, rating: 0, ratingSaved: false, ratingBusy: false },
    menu: false, modal: null,
    staff: { tab: "dashboard", filter: "all", q: "", email: "", pass: "", err: null, period: "90", calY: null, calM: null, chatSelected: "", chatMessage: "", apply: { name: "", email: "", role: "staff", password: "", err: null, busy: false }, nu: { name: "", email: "", role: "staff", password: "", e: {}, err: null } }
  };
  var app, navRoot, modalRoot, footRoot;

  function getPath(path) {
    var o = S, p = path.split(".");
    for (var i = 0; i < p.length - 1; i++) o = o[p[i]];
    return { obj: o, key: p[p.length - 1] };
  }
  function setPath(path, val) {
    var r = getPath(path); r.obj[r.key] = val;
    if (r.key === "checkIn" && r.obj.checkOut && val && r.obj.checkOut <= val) r.obj.checkOut = addDays(val, 1);
  }
  function getVal(path) { var r = getPath(path); return r.obj[r.key]; }

  /* ---------------------------------------------------------
     6. UI BUILDING BLOCKS
     --------------------------------------------------------- */
  function btn(label, o) {
    o = o || {};
    var cls = "btn btn-" + (o.v || "gold") + (o.size ? " btn-" + o.size : "") + (o.block ? " btn-block" : "") + (o.cls ? " " + o.cls : "");
    var attrs = o.attrs || "";
    if (o.href && o.ext) return '<a class="' + cls + '" href="' + esc(o.href) + '" target="_blank" rel="noopener noreferrer"' + attrs + ">" + label + "</a>";
    if (o.href) return '<a class="' + cls + '" href="' + esc(o.href) + '"' + attrs + ">" + label + "</a>";
    return '<button type="' + (o.type || "button") + '" class="' + cls + '"' + (o.disabled ? " disabled" : "") + (o.act ? ' data-act="' + o.act + '"' : "") + attrs + ">" + label + "</button>";
  }
  function notice(html, dark) { return '<div role="note" class="notice' + (dark ? " dark" : "") + '">' + icon("info") + "<div>" + html + "</div></div>"; }
  function heading(o) {
    return '<div class="sh' + (o.center ? " center" : "") + (o.light ? " light" : "") + '">' +
      (o.eyebrow ? '<p class="eyebrow">' + esc(o.eyebrow) + "</p>" : "") + "<h2>" + o.title + "</h2>" + (o.desc ? "<p>" + esc(o.desc) + "</p>" : "") + "</div>";
  }
  function rv(i) { return ' class="reveal" style="transition-delay:' + (i ? i * 80 : 0) + 'ms"'; }
  function rvc(cls, i) { return ' class="' + cls + ' reveal" style="transition-delay:' + (i ? i * 80 : 0) + 'ms"'; }

  var uid = 0;
  function field(o) {
    var id = "f" + (++uid), val = o.path ? getVal(o.path) : o.value;
    var tag = o.tag || "input";
    var common = ' id="' + id + '"' + (o.path ? ' data-bind="' + o.path + '"' : "") + (o.rr ? " data-rr" : "") + (o.req ? " required" : "") + (o.err ? ' aria-invalid="true"' : "") + (o.ac ? ' autocomplete="' + o.ac + '"' : "");
    var ctl;
    if (tag === "select") {
      ctl = "<select" + common + ">" + o.opts.map(function (op) { return '<option value="' + esc(op[0]) + '"' + (String(val) === String(op[0]) ? " selected" : "") + ">" + esc(op[1]) + "</option>"; }).join("") + "</select>";
    } else if (tag === "textarea") {
      ctl = "<textarea" + common + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + ">" + esc(val) + "</textarea>";
    } else if ((o.type || "text") === "date") {
      var dateText = val ? formatDate(String(val), { day: "numeric", month: "short", year: "numeric" }) : "Add date";
      ctl = '<div class="jp-date-control"><button type="button" class="jp-date-trigger" data-act="date-open" data-target="' + id + '" aria-controls="' + id + '" aria-label="Choose ' + esc(o.label) + ' date">' +
        '<span class="jp-date-trigger-icon">' + icon("calendar-days") + '</span><span class="jp-date-trigger-copy"><b>' + esc(dateText) + '</b></span></button>' +
        '<input class="jp-date-native"' + common + ' type="date" value="' + esc(val) + '"' + (o.min ? ' min="' + o.min + '"' : "") + ' tabindex="-1" aria-hidden="true"></div>';
    } else {
      ctl = "<input" + common + ' type="' + (o.type || "text") + '" value="' + esc(val) + '"' + (o.min ? ' min="' + o.min + '"' : "") + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + ">";
    }
    return '<div class="field' + (o.err ? " invalid" : "") + '"><label for="' + id + '">' + esc(o.label) + (o.req ? ' <span class="req">*</span>' : "") + "</label>" + ctl +
      (o.hint && !o.err ? '<p class="hint">' + esc(o.hint) + "</p>" : "") + (o.err ? '<p class="err" role="alert">' + esc(o.err) + "</p>" : "") + "</div>";
  }
  function counter(label, path, min, max) {
    var v = getVal(path);
    return '<div class="field"><span class="lbl">' + esc(label) + '</span><div class="counter" role="group" aria-label="' + esc(label) + '">' +
      '<button type="button" data-act="ctr" data-path="' + path + '" data-d="-1" data-min="' + min + '" data-max="' + max + '" aria-label="Decrease ' + esc(label) + '"' + (v <= min ? " disabled" : "") + ">−</button>" +
      '<output aria-live="polite">' + v + "</output>" +
      '<button type="button" data-act="ctr" data-path="' + path + '" data-d="1" data-min="' + min + '" data-max="' + max + '" aria-label="Increase ' + esc(label) + '"' + (v >= max ? " disabled" : "") + ">+</button></div></div>";
  }

  function pageHeader(o) {
    return '<section class="page-header on-dark"><img src="' + esc(o.image || photoSrc("nyali-beach-2022")) + '" alt="" aria-hidden="true"><div class="container">' +
      (o.eyebrow ? '<p class="eyebrow">' + esc(o.eyebrow) + "</p>" : "") + "<h1>" + o.title + "</h1>" +
      (o.desc ? '<p class="lead">' + esc(o.desc) + "</p>" : "") + (o.extra || "") + "</div></section>";
  }

  function carousel(images, o) {
    o = o || {};
    if (!images.length) return '<div class="carousel"></div>';
    var id = o.id || "";
    return '<div class="carousel' + (o.wide ? " r16-10" : "") + '" data-carousel="' + id + '" data-i="0" role="group" aria-roledescription="carousel" aria-label="Accommodation images">' +
      images.map(function (im, i) { return '<img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="' + (o.eager && i === 0 ? "eager" : "lazy") + '" class="' + (i === 0 ? "on" : "") + '" onerror="this.classList.add(\'bad\')">'; }).join("") +
      (images[0].alt ? '<p class="car-cap" aria-live="polite">' + esc(images[0].alt) + "</p>" : "") +
      (images.length > 1 ?
        '<button type="button" class="arrow prev" data-act="car" data-d="-1" aria-label="Previous image">' + icon("chevron-left") + "</button>" +
        '<button type="button" class="arrow next" data-act="car" data-d="1" aria-label="Next image">' + icon("chevron-right") + "</button>" +
        '<div class="dots">' + images.map(function (_, i) { return '<button type="button" data-act="car-go" data-go="' + i + '" aria-label="Show image ' + (i + 1) + " of " + images.length + '" class="' + (i === 0 ? "on" : "") + '"></button>'; }).join("") + "</div>" : "") + "</div>";
  }

  function accCard(a, compact, i) {
    return "<div" + rv(i) + '><article class="acc-card">' + carousel(a.images) +
      '<div class="body"><h3><a href="#/accommodations/' + a.id + '">' + esc(a.name) + "</a></h3>" +
      '<p class="desc">' + esc(a.description) + "</p>" +
      '<dl class="specs"><div><dt class="sr-only">Size</dt>' + icon("maximize") + "<dd>" + esc(a.sizeLabel) + "</dd></div>" +
      '<div><dt class="sr-only">Bedrooms</dt>' + icon("bed") + "<dd>" + esc(a.bedrooms) + "</dd></div>" +
      '<div><dt class="sr-only">Occupancy</dt>' + icon("users") + "<dd>" + esc(a.capacityLabel) + "</dd></div></dl>" +
      (!compact ? '<p class="xs muted mt-2">Beds: ' + esc(a.beds) + "</p>" + '<ul class="chips">' + a.amenities.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="foot"><div class="price-row"><p class="eyebrow">' + (a.customQuotation ? "Custom quotation from" : "From") + '</p><p class="price">' + fmt(lowestRate(a.rates)) + "<small>/ night</small></p></div>" +
      '<div class="actions">' + btn("View Details", { v: "dark", size: "sm", href: "#/accommodations/" + a.id }) +
      (!compact ? btn("View Rates", { v: "outline", size: "sm", act: "rates", attrs: ' data-id="' + a.id + '"' }) : "") +
      btn("Book Now", { size: "sm", act: "book", attrs: ' data-acc="' + a.id + '"' }) + "</div></div></div></article></div>";
  }

  function visibleAcc() { return ACCOMMODATIONS.filter(function (a) { return a.visible; }); }
  function findAcc(id) { return ACCOMMODATIONS.filter(function (a) { return a.id === id; })[0]; }

  /* ---------------------------------------------------------
     7. PAGES
     --------------------------------------------------------- */
  function coastalGuideHtml() {
    return '<section class="jp-coast-guide section-xl" id="discover-coast" aria-labelledby="jp-coast-title"><div class="container wide">' +
      '<div class="jp-coast-intro"><div><p class="eyebrow">THE NORTH COAST · MOMBASA</p><h2 id="jp-coast-title">Make the coast part of your stay.</h2></div><p>Nyali places you on Mombasa’s north coast, with Indian Ocean shoreline, marine experiences and the city’s Swahili heritage all part of the wider destination. Here are a few ideas to help guests plan beyond the residence.</p></div>' +
      '<div class="jp-coast-grid">' +
      '<article class="jp-coast-story jp-coast-story-main"><a class="jp-coast-image" href="#/gallery"><img src="' + esc(photoSrc("nyali-beach-palms")) + '" alt="The beachfront at Jumeirah Palms, Nyali" loading="lazy"></a><div class="jp-coast-copy"><span class="jp-coast-index">01 / THE SHORELINE</span><h3>Nyali Beach</h3><p>A stretch of Mombasa’s north-coast shoreline for beach walks, sea views and time beside the Indian Ocean. Sea conditions and tides change, so check local guidance before swimming or arranging water activities.</p><a href="' + landmarkUrl("Nyali Beach, Mombasa, Kenya") + '" target="_blank" rel="noopener noreferrer">Explore Nyali Beach ' + icon("arrow-up-right") + '</a></div></article>' +
      '<article class="jp-coast-story"><a class="jp-coast-image" href="#/gallery"><img src="' + esc(photoSrc("nyali-beach-2022")) + '" alt="The Indian Ocean seen from Jumeirah Palms" loading="lazy"></a><div class="jp-coast-copy"><span class="jp-coast-index">02 / UNDER THE SURFACE</span><h3>Mombasa Marine National Park</h3><p>A protected marine environment with coral gardens and resident marine life. Snorkelling and diving are among the experiences available through authorised operators.</p><a href="https://kws.go.ke/park/mombasa-marine-national-park-reserve/" target="_blank" rel="noopener noreferrer">Visitor information ' + icon("arrow-up-right") + '</a></div></article>' +
      '<article class="jp-coast-story"><a class="jp-coast-image" href="#/gallery"><img src="' + esc(photoSrc("nyali-fishing-boat")) + '" alt="Evening at Jumeirah Palms, Nyali" loading="lazy"></a><div class="jp-coast-copy"><span class="jp-coast-index">03 / CULTURE & HERITAGE</span><h3>Fort Jesus & Old Town</h3><p>Explore Mombasa’s layered coastal history at Fort Jesus, built by the Portuguese in the late sixteenth century and inscribed on UNESCO’s World Heritage List in 2011.</p><a href="https://whc.unesco.org/en/list/1295/" target="_blank" rel="noopener noreferrer">Discover the UNESCO site ' + icon("arrow-up-right") + '</a></div></article>' +
      '</div>' +
      '</div></section>';
  }


  function holidayPackagesHtml() {
    var packages = [
      { n: "01", name: "A coastal weekend", stay: "2 nights · 3 days", slot: "pool", alt: "Jumeirah Palms Resort pool deck", desc: "A short Nyali reset with time for the pool, beach walks and the wider Mombasa coastline." },
      { n: "02", name: "A family coast break", stay: "3 nights · 4 days", slot: "bedroom", alt: "Jumeirah Palms Resort apartment bedroom", desc: "A relaxed base for families who want apartment-style space and easy access to Nyali attractions." },
      { n: "03", name: "An extended escape", stay: "7 nights or more", slot: "ocean-view", alt: "Jumeirah Palms Resort sea-facing balcony", desc: "A longer coastal stay for remote work, relocation, repeat visits or simply more time by the ocean." }
    ];
    return '<section class="jp-holiday-section section-xl" aria-labelledby="jp-holiday-title"><div class="container wide"><div class="jp-holiday-head"><div><p class="eyebrow">PLAN YOUR MOMBASA HOLIDAY</p><h2 id="jp-holiday-title">A coast break, shaped around you.</h2></div><p>Choose a stay length to start the conversation. The reservations team will confirm available accommodation, final rates and any requested extras before a booking is accepted.</p></div><div class="jp-holiday-grid">' +
      packages.map(function (p, i) { return '<article class="jp-holiday-item jp-holiday-item-' + (i + 1) + '"><a class="jp-holiday-image" href="#/accommodations"><img src="' + esc(photoSrc(p.slot)) + '" alt="' + esc(p.alt) + '" loading="lazy"><span class="jp-holiday-number">' + p.n + '</span></a><div class="jp-holiday-copy"><p class="jp-holiday-stay">' + p.stay + '</p><h3>' + p.name + '</h3><p>' + p.desc + '</p><a href="#/contact">Request a tailored quote ' + icon("arrow-up-right") + '</a></div></article>'; }).join("") +
      '</div><div class="jp-holiday-note"><span>GOOD TO KNOW</span><p>Holiday-package prices and inclusions are quoted for your selected dates. Transfers, meals and excursions are not included unless confirmed in writing by the resort.</p></div></div></section>';
  }

  function stayPlanningHtml() {
    var steps = [
      ["01", "Choose a residence", "Compare the available accommodation types, listed capacity and features. Ask the team to confirm any details marked as provisional."],
      ["02", "Set your dates", "Enter check-in, check-out and guest numbers to view an indicative estimate. The estimate is not a live availability confirmation."],
      ["03", "Send a request", "Submit your preferred stay and the reservations team will confirm availability, final pricing and the next steps directly."]
    ];
    return '<section class="jp-plan-section section-lg" aria-labelledby="jp-plan-title"><div class="container wide"><div class="jp-plan-head"><p class="eyebrow">A SIMPLE WAY TO ARRANGE YOUR STAY</p><h2 id="jp-plan-title">From first look to confirmed plans.</h2><p>Clear information at every step, with the reservations team available when you need help.</p></div><div class="jp-plan-steps">' +
      steps.map(function (st) { return '<article class="jp-plan-step"><span>' + st[0] + '</span><h3>' + st[1] + '</h3><p>' + st[2] + '</p></article>'; }).join("") +
      '</div><div class="jp-plan-actions"><a href="#/accommodations">Compare residences ' + icon("arrow-up-right") + '</a><a href="#search" data-act="scroll-search">Check dates &amp; estimate ' + icon("arrow-up-right") + '</a><a href="#/contact">Ask the reservations team ' + icon("arrow-up-right") + '</a></div></div></section>';
  }

  function officialJumeirahReferenceHtml() {
    var images = [
      { slot: "exterior", alt: "Jumeirah Palms Resort exterior in Nyali, Mombasa", cap: "The property · Exterior" },
      { slot: "pool", alt: "Jumeirah Palms Resort pool deck", cap: "Poolside · Outdoor relaxation" },
      { slot: "bedroom", alt: "Bedroom in a Jumeirah Palms Resort apartment", cap: "The residence · Bedroom" },
      { slot: "living", alt: "Living room in a Jumeirah Palms Resort apartment", cap: "The residence · Living area" },
      { slot: "kitchen", alt: "Kitchenette in a Jumeirah Palms Resort apartment", cap: "The residence · Kitchenette" },
      { slot: "ocean-view", alt: "Jumeirah Palms Resort apartment balcony and sea outlook", cap: "Coastal outlook · Balcony" }
    ];
    return '<section class="jp-brand-reference section-lg" aria-labelledby="jp-reference-title"><div class="container wide"><div class="jp-reference-head"><div><p class="eyebrow">THE PROPERTY · NYALI, MOMBASA</p><h2 id="jp-reference-title">A closer look at Jumeirah Palms.</h2></div><p>The residences, outdoor spaces and sea-facing setting, ready for your stay.</p></div><div class="jp-reference-grid jp-property-photo-grid">' +
      images.map(function (im, i) { return '<figure class="jp-reference-figure jp-reference-' + (i + 1) + '"><a href="#/gallery"><img src="' + esc(photoSrc(im.slot)) + '" alt="' + esc(im.alt) + '" loading="lazy"></a><figcaption>' + esc(im.cap) + '</figcaption></figure>'; }).join("") +
      '</div><p class="jp-reference-more"><a href="#/gallery">See the full gallery ' + icon("arrow-up-right") + '</a></p></div></section>';
  }

  function pHome() {
    return heroHtml() + searchHtml() + introHtml() + featuredHtml() + amenPreviewHtml() + holidayPackagesHtml() + stayPlanningHtml() + coastalGuideHtml() + officialJumeirahReferenceHtml() + offersPreviewHtml() + testimonialsHtml() + locPreviewHtml() + finalCta();
  }

  function homeReviewTicker() {
    var rating = Math.max(0, Math.min(5, Number(S.guest.rating) || 0));
    var signedIn = !!S.auth.user && S.auth.status === "guest";
    var hint = S.guest.ratingSaved ? "Thank you" : (signedIn ? "Rate your stay" : "Sign in to rate");
    var stars = "";
    for (var i = 1; i <= 5; i++) {
      stars += '<button type="button" class="jp-rating-star' + (i <= rating ? ' is-active' : '') + '" data-act="guest-rate" data-v="' + i + '"' +
        (S.guest.ratingBusy ? ' disabled' : '') + ' role="radio" aria-checked="' + (rating === i) + '" aria-label="Rate ' + i + ' out of 5 stars" title="' + i + ' out of 5 stars">★</button>';
    }
    return '<div class="jp-home-review" aria-label="Guest rating"><span class="jp-home-review-label">GUEST RATING</span>' +
      '<div class="jp-rating-stars" role="radiogroup" aria-label="Rate your stay from one to five stars">' + stars + '</div>' +
      '<span class="jp-home-review-hint" aria-live="polite">' + (S.guest.ratingBusy ? 'Saving…' : hint) + '</span></div>';
  }

  function heroHtml() {
    var slides = [["hero-property", "Jumeirah Palms Resort pool and ocean-facing deck, Nyali, Mombasa"], ["exterior", "Jumeirah Palms Resort exterior, Nyali, Mombasa"], ["ocean-view", "Ocean view from Jumeirah Palms"]];
    return '<section class="hero on-dark jp-hero" aria-label="Welcome to Jumeirah Palms & Resort">' +
      homeReviewTicker() +
      slides.map(function (s, i) { return '<img class="hero-slide' + (i === 0 ? " on" : "") + '" src="' + esc(photoSrc(s[0])) + '" alt="' + (i === 0 ? esc(s[1]) : "") + '"' + (i ? ' aria-hidden="true"' : "") + ' loading="' + (i === 0 ? 'eager' : 'lazy') + '">'; }).join("") +
      '<div class="jp-hero-glow" aria-hidden="true"></div><div class="jp-hero-grain" aria-hidden="true"></div>' +
      '<div class="hero-inner jp-hero-inner"><div class="jp-hero-copy"><p class="eyebrow">Nyali · Mombasa · Kenya</p>' +
      '<div class="jp-hero-kicker"><span class="jp-kicker-orbit"><i></i><i></i><i></i></span><span>Serviced residences on the Kenyan coast</span></div>' +
      '<h1>' + esc(CONTENT.heroHeadline) + '</h1><p class="sub">' + esc(CONTENT.heroSubtext) + '</p>' +
      '<div class="cta">' + btn('Explore the residences', { size: 'lg', href: '#/accommodations' }) + btn('Plan your stay', { size: 'lg', v: 'outline-light', act: 'book' }) + '</div>' +
      '<div class="jp-hero-footnote"><span>01 / COASTAL LIVING</span><span>SHORT ESCAPES · EXTENDED STAYS</span></div></div>' +
      '<aside class="jp-hero-feature" aria-label="The Jumeirah Palms experience"><div class="jp-feature-top"><span>THE JUMEIRAH PALMS EXPERIENCE</span><span class="jp-feature-dot"></span></div>' +
      '<div class="jp-feature-emblem">' + logoMark() + '</div><p class="jp-feature-title">Room to slow down.<br><em>Space to feel at home.</em></p>' +
      '<p class="jp-feature-copy">A coastal address for weekends away, longer stays and everything in between.</p>' +
      '<a href="#search" data-act="scroll-search" class="jp-feature-link">Explore stay options ' + icon('arrow-up-right') + '</a></aside></div>' +
      '<div class="jp-hero-bottom"><span>INDIAN OCEAN · NYALI</span><span class="jp-scroll-cue"><i></i> SCROLL TO DISCOVER</span></div>' +
      '</section>';
  }

  function homeProofStrip() {
    var items = [
      ['01', 'Nyali, Mombasa', 'A coastal address on Kenya’s Indian Ocean shore'],
      ['02', 'Serviced residences', 'Furnished spaces designed around everyday comfort'],
      ['03', 'Short & extended stays', 'Enquire directly about the stay that suits you']
    ];
    return '<section class="jp-proof-strip" aria-label="At a glance"><div class="jp-proof-inner">' + items.map(function (p) {
      return '<div class="jp-proof-item"><span class="jp-proof-no">' + p[0] + '</span><div><strong>' + p[1] + '</strong><small>' + p[2] + '</small></div><span class="jp-proof-arrow">' + icon('arrow-up-right') + '</span></div>';
    }).join('') + '</div></section>';
  }

  function searchHtml() {
    var s = S.search, today = todayISO(), nights = nightsBetween(s.checkIn, s.checkOut);
    var h = '<section id="search" aria-label="Check availability" class="search jp-search"><div class="search-card"><form data-form="search" novalidate><div class="search-grid">' +
      field({ label: "Check-in", type: "date", path: "search.checkIn", min: today, rr: true }) +
      field({ label: "Check-out", type: "date", path: "search.checkOut", min: s.checkIn ? addDays(s.checkIn, 1) : today, rr: true }) +
      counter("Adults", "search.adults", 1, MAX_ADULTS) + counter("Children", "search.children", 0, MAX_CHILDREN) +
      field({ label: "Accommodation", tag: "select", path: "search.type", opts: FILTERS.map(function (f) { return [f.id, f.label]; }) }) +
      '<div class="end">' + btn(icon("calendar-check") + " Check Availability", { type: "submit", block: true, size: "lg" }) + "</div></div>" +
      '<div aria-live="polite">' + (s.error ? '<p role="alert" class="err-text mt-4">' + esc(s.error) + "</p>" : (nights > 0 ? '<p class="xs muted mt-4">' + nights + " night" + (nights > 1 ? "s" : "") + " selected</p>" : "")) + "</div></form>";
    if (s.results) {
      h += '<div class="results">' + notice("<strong>Estimated totals.</strong> Calculated from our seasonal rates. The reservations team confirms availability and the final rate.");
      if (!s.results.length) h += '<p class="small muted mt-5">No accommodation matches this type. Try “All Units”.</p>';
      else h += '<ul class="result-list">' + s.results.map(function (r) {
        return '<li class="result' + (r.fits ? "" : " dim") + '"><div><h3>' + esc(r.name) + '</h3><p class="xs muted mt-1">' + formatDate(s.checkIn) + " to " + formatDate(s.checkOut) + " · " + r.nights + " night" + (r.nights > 1 ? "s" : "") + '</p><p class="xs muted mt-1">' + esc(r.seasons) + "</p>" +
          (!r.fits ? '<p class="xs mt-2" style="color:var(--red);font-weight:500">Your party of ' + (s.adults + s.children) + " may exceed this unit’s listed occupancy (" + esc(r.capacityLabel) + ").</p>" : "") + "</div>" +
          '<div class="flex items-end justify-between gap-3 mt-4"><div><p class="eyebrow">' + (r.custom ? "Estimate, quotation required" : "Estimated total") + '</p><p class="price">' + fmt(r.total) + "</p></div>" +
          btn("Request", { size: "sm", act: "search-request", attrs: ' data-id="' + r.id + '"' }) + "</div></li>";
      }).join("") + "</ul>";
      h += "</div>";
    }
    return h + "</div></section>";
  }

  function runSearch() {
    var s = S.search, err = validateStay(s.checkIn, s.checkOut);
    s.error = err;
    if (err) { s.results = null; return; }
    var guests = s.adults + s.children;
    s.results = visibleAcc().filter(function (a) { return s.type === "all" || a.filters.indexOf(s.type) > -1; }).map(function (a) {
      var b = calculateBreakdown({ rates: a.rates, checkIn: s.checkIn, checkOut: s.checkOut, rooms: 1, addOns: {} });
      return { id: a.id, name: a.name, capacityLabel: a.capacityLabel, nights: b.nights, total: b.total, custom: !!a.customQuotation,
        seasons: groupNights(b.nightly).map(function (g) { return g.nights + " x " + SEASON_LABELS[g.season]; }).join(", "), fits: guests <= a.capacity };
    });
  }

  function introHtml() {
    var pillars = [["anchor", "Direct Nyali Beachfront", "A coastal address on the Indian Ocean in Nyali, Mombasa."], ["armchair", "Fully Furnished Residences", "Serviced apartments with kitchens and balconies, ready to live in."], ["building", "Corporate & Long-Stay Ready", "Monthly arrangements for executives and relocating professionals."]];
    return '<section class="section-lg"><div class="container"><div class="two-col"><div' + rv() + '><div class="photo-stack"><img class="a" src="' + esc(photoSrc("exterior")) + '" alt="Jumeirah Palms Resort" loading="lazy"><img class="b" src="' + esc(photoSrc("pool")) + '" alt="Pool terrace at Jumeirah Palms" loading="lazy"></div></div>' +
      "<div" + rv(1) + ">" + heading({ eyebrow: "The Jumeirah Palms experience", title: esc(CONTENT.introHeadline), desc: CONTENT.introBody }) +
      '<ul class="pillars">' + pillars.map(function (p) { return '<li class="pillar"><span class="ico-circle">' + icon(p[0]) + "</span><div><h3>" + p[1] + "</h3><p>" + p[2] + "</p></div></li>"; }).join("") + "</ul>" +
      '<p class="xs mt-6" style="color:rgba(22,22,22,.5)">Facilities and services are published only after management verification.</p></div></div></div></section>';
  }

  function featuredHtml() {
    return '<section class="section-lg bg-white"><div class="container"><div class="head-row">' + heading({ eyebrow: "Accommodations", title: "Residences made for the coast." }) + btn("View all accommodations", { v: "outline", href: "#/accommodations" }) + "</div>" +
      '<div class="card-grid three mt-14">' + visibleAcc().slice(0, 3).map(function (a, i) { return accCard(a, true, i); }).join("") + "</div></div></section>";
  }

  function bento(preview) {
    return '<div class="bento">' + AMENITIES.map(function (c, i) {
      var inner = '<img src="' + esc(photoSrc(c.image)) + '" alt="' + esc(photoAlt(c.image, c.title)) + '" loading="lazy" decoding="async"><div class="txt"><span class="ico">' + icon(c.icon) + "</span><h3>" + esc(c.title) + "</h3><p>" + esc(c.description) + '</p><span class="more">' + (preview ? "Explore amenities" : "View details") + " " + icon("arrow-up-right") + "</span></div>";
      var cls = "tile on-dark " + c.size + " reveal";
      var st = ' style="transition-delay:' + i * 60 + 'ms"';
      return preview ? '<a href="#/amenities" class="' + cls + '"' + st + ">" + inner + "</a>" : '<button type="button" class="' + cls + '"' + st + ' data-act="amenity" data-id="' + c.id + '" aria-haspopup="dialog">' + inner + "</button>";
    }).join("") + "</div>";
  }
  function amenPreviewHtml() {
    return '<section class="section-xl" aria-labelledby="amen-title"><div class="container"><div class="head-row"><div id="amen-title">' + heading({ eyebrow: "Amenities & dining", title: "Unhurried days, beautifully equipped.", desc: "Places to relax, dine and explore, all within the resort or a short walk away." }) + "</div>" + btn("All amenities", { v: "outline", href: "#/amenities" }) + '</div><div class="mt-14">' + bento(true) + "</div></div></section>";
  }

  function offersPreviewHtml() {
    return '<section class="section-lg bg-obsidian on-dark"><div class="container"><div class="two-col"><div>' + heading({ light: true, eyebrow: "Offers & long-stay", title: "Stay longer. Pay less.", desc: "Direct-booking staycations and extended-stay arrangements for corporate and relocating guests." }) +
      '<div class="flex flex-wrap gap-4 mt-8">' + btn("See offers", { href: "#/offers" }) + btn("Long-stay enquiries", { v: "outline-light", href: "#/offers" }) + "</div></div>" +
      '<div class="offer-mini"><div><p class="eyebrow">Direct booking staycation</p><p class="n">' + fmt(DIRECT_RATE) + "</p><small>per night</small></div>" +
      '<div><p class="eyebrow">Corporate &amp; relocation</p><p class="t">Monthly rates &amp; extended-stay discounts</p><small>Quotation on enquiry</small></div></div></div></div></section>';
  }

  function testimonialsBody() {
    var ok = TESTIMONIALS.filter(function (t) { return t.approved; });
    if (!ok.length) return '<div class="empty-card">' + icon("quote") + '<p class="t">Guest reviews will appear here.</p><p class="d">We only publish genuine guest reviews that management has approved. None have been added yet, so nothing is shown rather than anything invented.</p></div>';
    return '<div class="quote-grid">' + ok.map(function (t) {
      var stars = ""; for (var i = 0; i < 5; i++) stars += icon("star", i < t.rating ? "fill" : "");
      return '<figure class="quote"><div class="stars" role="img" aria-label="' + t.rating + ' out of 5 stars">' + stars + "</div><blockquote>“" + esc(t.quote) + "”</blockquote><figcaption><b>" + esc(t.displayName) + "</b><small>" + formatDate(t.date, { month: "long", year: "numeric" }) + (t.source ? " · " + esc(t.source) : "") + "</small></figcaption></figure>";
    }).join("") + "</div>";
  }
  function testimonialsHtml() {
    return '<section id="guest-reviews" class="section-xl bg-white"><div class="container">' + heading({ center: true, eyebrow: "Guest voices", title: "Words from our guests." }) + '<div class="mt-14">' + testimonialsBody() + "</div></div></section>";
  }

  function mapBox(variant, cls) {
    return '<div class="map ' + cls + '" data-map="' + variant + '"></div>';
  }
  function locPreviewHtml() {
    return '<section class="section-xl"><div class="container"><div class="two-col loc"><div>' + heading({ eyebrow: "Location", title: "Discover our location from above.", desc: "Explore Jumeirah Palms & Resort from a different perspective. Discover our location in Nyali, surrounded by the beauty of the Kenyan coast and the Indian Ocean." }) +
      '<p class="small muted mt-6">' + esc(SITE.address) + '</p><div class="mt-8">' + btn("Explore the map", { href: "#/location" }) + "</div></div>" + mapBox("preview", "h-prev") + "</div></div></section>";
  }
  function finalCta() {
    return '<section class="final-cta on-dark" aria-label="Book your stay"><img src="' + esc(photoSrc("nyali-beach-2022")) + '" alt="" aria-hidden="true" loading="lazy"><div class="container"><h2>' + esc(CONTENT.finalCtaHeadline) + '</h2><div class="mt-10">' + btn("Book Your Stay", { size: "lg", act: "book" }) + "</div></div></section>";
  }

  /* ---- about ---- */
  function pAbout() {
    var values = [["Coastal luxury", "Architecture and interiors that feel refined, calm and open to the sea."], ["Swahili warmth", "Hospitality rooted in the generosity of the Kenyan coast."], ["Room to live", "Furnished residences with kitchens and balconies, built for longer stays too."]];
    return pageHeader({ eyebrow: "About", title: "Coastal hospitality, thoughtfully designed.", desc: "Serviced residences on the Kenyan coast for short escapes and longer stays.", image: photoSrc("exterior") }) +
      '<section class="section-lg"><div class="container"><div class="two-col"><div' + rv() + '><h2 class="h2" style="font-size:3rem;line-height:1.1">' + esc(CONTENT.aboutTitle) + '</h2><p class="mt-6 muted" style="line-height:1.7;color:rgba(22,22,22,.75)">' + esc(CONTENT.aboutBody) + '</p><div class="flex flex-wrap gap-3 mt-8">' + btn("View accommodations", { href: "#/accommodations" }) + btn("Contact us", { v: "outline", href: "#/contact" }) + "</div></div>" +
      '<img class="about-photo" src="' + esc(photoSrc("hero-coast")) + '" alt="Nyali Beach coastline near the resort in Mombasa, Kenya; nearby location photograph, not a property photograph" loading="lazy"></div>' +
      '<ul class="about-values">' + values.map(function (v) { return "<li><h3>" + v[0] + "</h3><p>" + v[1] + "</p></li>"; }).join("") + "</ul></div></section>";
  }

  /* ---- accommodations ---- */
  function pAccommodations() {
    var vis = visibleAcc();
    var counts = FILTERS.map(function (f) { return { id: f.id, label: f.label, count: f.id === "all" ? vis.length : vis.filter(function (a) { return a.filters.indexOf(f.id) > -1; }).length }; });
    var list = S.filter === "all" ? vis : vis.filter(function (a) { return a.filters.indexOf(S.filter) > -1; });
    return pageHeader({ eyebrow: "Accommodations", title: "Find your coastal residence.", desc: "Studios, one-bedroom apartments and an executive penthouse, each designed for comfort on the Kenyan coast." }) +
      '<section class="section" aria-label="Accommodation catalogue"><div class="container"><div role="tablist" aria-label="Filter accommodations" class="pills">' +
      counts.map(function (f) { return '<button type="button" role="tab" class="pill" aria-selected="' + (S.filter === f.id) + '" data-act="filter" data-id="' + f.id + '">' + esc(f.label) + ' <span class="n">(' + f.count + ")</span></button>"; }).join("") + "</div>" +
      '<p class="small muted mt-6" aria-live="polite">Showing ' + list.length + " of " + vis.length + ' units</p><div class="card-grid xl-three mt-8">' + list.map(function (a, i) { return accCard(a, false, i); }).join("") + "</div>" +
      (!list.length ? '<p class="text-center muted mt-10">No units match this filter.</p>' : "") +
      '<div class="mt-10">' + notice("Prices are per room per night and exclude optional add-ons.") + "</div></div></section>";
  }

  function pDetail(id) {
    var a = findAcc(id);
    if (!a) return pageHeader({ title: "Accommodation not found" }) + '<div class="container text-center section"><p class="muted">We could not find that accommodation.</p><div class="mt-6">' + btn("View all accommodations", { href: "#/accommodations" }) + "</div></div>";
    if (S.est.accId !== id) S.est = { accId: id, checkIn: "", checkOut: "", adults: 2, children: 0 };
    var similar = visibleAcc().filter(function (x) { return x.id !== a.id; }).slice(0, 2);
    var specs = [["maximize", "Size", a.sizeLabel], ["bed", "Bedrooms", a.bedrooms], ["bath", "Bathrooms", a.bathrooms], ["bed", "Beds", a.beds], ["users", "Occupancy", a.capacityLabel]];
    return pageHeader({ eyebrow: "Accommodation", title: esc(a.name), desc: a.tagline, image: a.images[0] && a.images[0].src, extra: '<div class="back"><a href="#/accommodations">← All accommodations</a></div>' }) +
      '<div class="container section"><div class="detail-grid"><div class="min-w-0 detail">' +
      '<div class="rounded-shadow" data-gallery="main">' + carousel(a.images, { wide: true, eager: true, id: "main" }) + "</div>" +
      '<div class="thumbs hide-scrollbar" aria-label="Image thumbnails">' + a.images.map(function (im, i) { return '<button type="button" data-act="thumb" data-go="' + i + '" aria-label="Image ' + (i + 1) + '" aria-pressed="' + (i === 0) + '"><img src="' + esc(im.src) + '" alt="" loading="lazy"></button>'; }).join("") + "</div>" +
      "<h2>Overview</h2><p class=\"lead\">" + esc(a.longDescription) + "</p>" +
      "<h2>Specifications</h2><dl class=\"spec-grid\">" + specs.map(function (s) { return '<div class="spec-box">' + icon(s[0]) + '<div><dt class="eyebrow">' + s[1] + "</dt><dd>" + esc(s[2]) + "</dd></div></div>"; }).join("") + "</dl>" +
      "<h2>Facilities</h2><ul class=\"tick-list\">" + a.amenities.map(function (x) { return "<li>" + icon("check") + esc(x) + "</li>"; }).join("") + "</ul>" +
      "<h2>Occupancy</h2><p class=\"small mt-4\" style=\"color:rgba(22,22,22,.75)\">" + esc(a.capacityLabel) + ". Please confirm the exact occupancy limit when you enquire.</p>" +
      "<h2>Seasonal pricing</h2>" + rateTable(a) +
      (a.customQuotation ? '<div class="mt-4">' + notice("Priced by quotation. The rates shown are the starting price per night.") + "</div>" : "") +
      
      '</div><aside class="sticky-aside" aria-label="Availability and booking"><div id="estimator">' + estimatorHtml(a) + '</div><div class="mt-4">' + btn("Start a booking request", { v: "dark", size: "lg", block: true, act: "book", attrs: ' data-acc="' + a.id + '"' }) + "</div></aside></div>" +
      (similar.length ? '<div class="mt-24"><h2 class="h2" style="font-size:3rem">Similar accommodations</h2><div class="card-grid mt-8">' + similar.map(function (x, i) { return accCard(x, true, i); }).join("") + "</div></div>" : "") + "</div>";
  }
  function rateTable(a) {
    return '<div class="rate-table"><table><caption class="sr-only">Nightly rates by season</caption><thead><tr><th scope="col">Season</th><th scope="col" class="hide-sm">Period</th><th scope="col" class="right">Per night</th></tr></thead><tbody>' +
      SEASON_CAL.map(function (s) { return '<tr><th scope="row">' + s.label + '</th><td class="hide-sm">' + s.period + '</td><td class="right per">' + fmt(a.rates[s.season]) + "</td></tr>"; }).join("") + "</tbody></table></div>";
  }
  function estimatorHtml(a) {
    var e = S.est, today = todayISO();
    var err = e.checkIn && e.checkOut ? validateStay(e.checkIn, e.checkOut) : null;
    var b = e.checkIn && e.checkOut && !err ? calculateBreakdown({ rates: a.rates, checkIn: e.checkIn, checkOut: e.checkOut, rooms: 1, addOns: {} }) : null;
    var over = e.adults + e.children > a.capacity;
    var msg = bookingWaMessage({ accName: a.name, checkIn: e.checkIn, checkOut: e.checkOut, adults: e.adults, children: e.children, price: b ? fmt(b.total) : "" });
    return '<div class="estimator"><h3>Check dates &amp; estimate</h3><div class="form-grid cols-2 mt-5">' +
      field({ label: "Check-in", type: "date", path: "est.checkIn", min: today, rr: true }) + field({ label: "Check-out", type: "date", path: "est.checkOut", min: e.checkIn ? addDays(e.checkIn, 1) : today, rr: true }) +
      counter("Adults", "est.adults", 1, 8) + counter("Children", "est.children", 0, 6) + "</div>" +
      '<div aria-live="polite">' + (err ? '<p role="alert" class="err-text mt-4">' + esc(err) + "</p>" : "") +
      (over ? '<p class="xs mt-3" style="color:var(--red);font-weight:500">Your party exceeds the listed occupancy (' + esc(a.capacityLabel) + ").</p>" : "") +
      (b ? '<div class="estimate-box"><p class="xs muted">' + formatDate(e.checkIn) + " to " + formatDate(e.checkOut) + " · " + b.nights + " night" + (b.nights > 1 ? "s" : "") + "</p><ul>" +
        groupNights(b.nightly).map(function (g) { return "<li><span>" + g.nights + " x " + SEASON_LABELS[g.season] + " @ " + fmt(g.rate) + "</span><span>" + fmt(g.nights * g.rate) + "</span></li>"; }).join("") +
        (b.discount > 0 ? '<li class="disc"><span>' + esc(b.discountLabel) + "</span><span>-" + fmt(b.discount) + "</span></li>" : "") + '</ul><p class="total"><span class="eyebrow">' + (a.customQuotation ? "Estimate" : "Estimated total") + "</span><b>" + fmt(b.total) + "</b></p></div>" : "") + "</div>" +
      '<div class="mt-5">' + notice("Estimate only, calculated on this website. It is not live availability and not a confirmed price.") + "</div>" +
      '<div class="flex flex-wrap gap-3 mt-5">' + btn("Book Now", { act: "book-est", attrs: ' data-acc="' + a.id + '"' }) + btn("Ask on WhatsApp", { v: "outline", href: waUrl(msg), ext: true }) + "</div></div>";
  }

  /* ---- amenities ---- */
  function pAmenities() {
    return pageHeader({ eyebrow: "Amenities & dining", title: "Everything within easy reach.", desc: "Slow mornings by the pool, coastal dining and effortless convenience.", image: photoSrc("pool") }) +
      '<section class="section"><div class="container">' + bento(false) + '<div class="mt-10">' + notice("Select any tile for details. These categories are proposals: no facility is advertised as existing until management verifies it.") + "</div></div></section>";
  }

  /* ---- offers ---- */
  function pOffers() {
    return pageHeader({ eyebrow: "Offers & long-stay", title: "Stay longer. Pay less.", desc: "Promotions for direct bookings and tailored arrangements for corporate and relocating guests." }) +
      '<section id="offers" class="section-lg bg-obsidian on-dark" aria-label="Offers and long-stay" style="padding-top:80px"><div class="container"><div class="offers-grid" style="margin-top:0">' +
      '<div' + rv() + '><article class="offer gold">' + icon("percent") + "<h3>Direct Booking Staycation</h3>" +
      '<p class="big">' + fmt(DIRECT_RATE) + "<small>per night</small></p><p class=\"xs mt-1\" style=\"color:rgba(255,255,255,.5)\">Our direct booking rate.</p>" +
      '<ul class="ticks">' + CONTENT.directBenefits.map(function (b) { return "<li>" + icon("check") + esc(b) + "</li>"; }).join("") + "</ul>" +
      '<div class="actions">' + btn("Request this offer", { act: "book" }) + "</div></article></div>" +
      "<div" + rv(1) + '><article class="offer">' + icon("briefcase") + "<h3>Corporate &amp; Relocation</h3><p class=\"small mt-4\" style=\"color:rgba(255,255,255,.7)\">For executives, corporate travellers, relocating professionals and extended-stay guests.</p>" +
      '<ul class="ticks">' + CONTENT.corporateBenefits.map(function (b) { return "<li>" + icon("check") + esc(b) + "</li>"; }).join("") + "</ul>" +
      '<div class="tiers"><p class="eyebrow">Automatic stay discounts in the booking estimate</p><ul>' + LONG_STAY.slice().reverse().map(function (t) { return "<li>" + t.minNights + "+ nights: " + t.percent + "% off the room subtotal</li>"; }).join("") + "</ul></div>" +
      '<div class="actions">' + btn("Make an enquiry", { act: "enquiry" }) + btn("Contact us", { v: "outline-light", href: "#/contact" }) + "</div></article></div></div>" +
      '<div class="mt-8">' + notice("Offers, discounts and monthly rates are confirmed with your booking.", true) + "</div></div></section>";
  }

  /* ---- gallery ---- */
  function galleryList() { return S.galCat === "All" ? GALLERY : GALLERY.filter(function (g) { return g.category === S.galCat; }); }
  function pGallery() {
    var list = galleryList();
    var used = GALLERY_CATS.filter(function (c) { return GALLERY.some(function (g) { return g.category === c; }); });
    var tabs = ["All"].concat(used);
    if (tabs.indexOf(S.galCat) < 0) S.galCat = "All";
    var hero = GALLERY[0] ? GALLERY[0].src : photoSrc("hero-property");
    return pageHeader({ eyebrow: "Gallery", title: "Inside Jumeirah Palms.", desc: "The residences, the pool deck and the Indian Ocean, as you will find them in Nyali.", image: hero }) +
      '<section class="section jp-gallery" aria-label="Photo gallery"><div class="container wide">' +
      '<div class="jp-gal-bar"><div role="tablist" aria-label="Gallery categories" class="jp-gal-tabs">' +
      tabs.map(function (t) {
        var n = t === "All" ? GALLERY.length : GALLERY.filter(function (g) { return g.category === t; }).length;
        return '<button type="button" role="tab" class="jp-gal-tab" aria-selected="' + (S.galCat === t) + '" data-act="galcat" data-id="' + esc(t) + '">' + esc(t) + '<span>' + n + '</span></button>';
      }).join("") + '</div></div>' +
      (list.length ? '<ul class="jp-gal-grid">' + list.map(function (g, i) {
        return '<li class="jp-gal-cell' + (i % 7 === 0 ? ' is-feature' : '') + '"><button type="button" class="jp-gal-item" data-act="lb" data-i="' + i + '" aria-label="Open photo: ' + esc(g.alt) + '"><img src="' + esc(g.src) + '" alt="' + esc(g.alt) + '" loading="lazy" decoding="async"><span class="jp-gal-cap">' + esc(g.alt) + '</span></button></li>';
      }).join("") + '</ul>' : '<p class="text-center muted mt-10">No photos in this category yet.</p>') +
      '<div class="jp-gal-cta"><p>Seen a residence you like?</p>' + btn("Plan your stay", { act: "book" }) + '</div>' +
      '</div></section>';
  }
  function lbPad(n) { return (n < 10 ? "0" : "") + n; }
  function lbTitle(c) { var w = String(c).split(" "); return "<span>" + esc(w[0]) + "</span>" + (w.length > 1 ? " <em>" + esc(w.slice(1).join(" ")) + "</em>" : ""); }
  function lightboxHtml() {
    var list = galleryList(), n = list.length, g = list[S.lb];
    if (!g) return "";
    var canFs = !!(document.fullscreenEnabled && $("#lb-root") && $("#lb-root").requestFullscreen);
    var rail = list.map(function (x, i) {
      return '<button type="button" class="lb2-thumb' + (i === S.lb ? " on" : "") + '" data-act="lb-go" data-i="' + i + '" aria-label="Photo ' + (i + 1) + ": " + esc(x.alt) + '"' + (i === S.lb ? ' aria-current="true"' : "") + '><img src="' + esc(x.src) + '" alt="" loading="lazy" decoding="async"></button>';
    }).join("");
    return '<div class="lb2 on-dark" role="dialog" aria-modal="true" aria-label="Photo viewer"><div class="lb2-panel">' +
      '<img class="lb2-bg" src="' + esc(g.src) + '" alt="' + esc(g.alt) + '">' +
      '<div class="lb2-shade"></div>' +
      '<p class="lb2-brand">Jumeirah <em>Palms</em></p>' +
      '<div class="lb2-tools">' + (canFs ? '<button type="button" data-act="lb-full" aria-label="Toggle full screen">' + icon("maximize") + "</button>" : "") + '<button type="button" class="lb2-close" data-act="lb-close" aria-label="Close viewer">' + icon("x") + "</button></div>" +
      '<div class="lb2-title"><p class="lb2-eyebrow"><i></i>' + esc(g.category) + '</p><h2>' + lbTitle(g.category) + "</h2></div>" +
      '<div class="lb2-info"><p class="lb2-cap">' + esc(g.alt) + '</p><span class="lb2-tag">' + esc(g.category) + '</span><a class="lb2-cta" href="#/booking" data-act="book">Reserve a stay <b>→</b></a></div>' +
      '<div class="lb2-count" aria-live="polite"><button type="button" class="lb2-arrow" data-act="lb-nav" data-d="-1" aria-label="Previous photo">←</button>' +
      '<div class="lb2-num"><strong>' + lbPad(S.lb + 1) + "</strong><span> / " + n + '</span><div class="lb2-bar"><i style="width:' + ((S.lb + 1) / n * 100).toFixed(2) + '%"></i></div></div>' +
      '<button type="button" class="lb2-arrow" data-act="lb-nav" data-d="1" aria-label="Next photo">→</button></div>' +
      '<div class="lb2-rail hide-scrollbar" aria-label="Photo thumbnails">' + rail + "</div></div></div>";
  }

  /* ---- location ---- */
  function pLocation() {
    return pageHeader({ eyebrow: "Location", title: "Nyali, Mombasa.", desc: "Mount Kenya Road, near Reef Hotel. Explore our surroundings from above.", image: photoSrc("drone") }) +
      '<section class="section-lg bg-sand"><div class="container">' + heading({ eyebrow: "Location", title: "Discover our location from above.", desc: "Explore Jumeirah Palms & Resort from a different perspective. Discover our location in Nyali, surrounded by the beauty of the Kenyan coast and the Indian Ocean." }) +
      '<div class="loc-grid">' + mapBox("full", "h-460") + '<aside class="loc-aside" aria-label="Location information"><h3>' + esc(SITE.name) + '</h3><ul class="info-list"><li>' + icon("map-pin") + esc(SITE.address) + '</li><li style="align-items:center">' + icon("phone") + '<a href="' + SITE.phoneHref + '">' + SITE.phone + "</a></li></ul>" +
      '<div class="stack">' + btn(icon("navigation") + " Directions", { href: directionsUrl(), ext: true, block: true, v: "dark" }) + btn("Explore on Google Maps " + icon("external"), { href: exploreUrl(), ext: true, block: true, v: "outline" }) + btn("Book your stay", { block: true, act: "book" }) + "</div>" +
      '<h4 class="eyebrow mt-8" style="font-family:var(--font-sans)">Nearby</h4><ul class="nearby">' + MAPS.landmarks.map(function (l) {
        return '<li data-lm="' + l.id + '"><a href="' + landmarkUrl(l.query) + '" target="_blank" rel="noopener noreferrer" data-lm-link>' + esc(l.name) + icon("external") + '</a><button type="button" data-act="lm" data-id="' + l.id + '" hidden>' + esc(l.name) + "<small>Show on map</small></button></li>";
      }).join("") + "</ul></aside></div>" +
      '<div class="mt-6">' + notice(MAPS.verifiedCoordinates ? "Map data provided by Google Maps." : "Property coordinates are not hard-coded. The pin is resolved by Google from the supplied address and must be verified by management before launch. Map data provided by Google Maps.") + "</div></div></section>" + coastalGuideHtml() + stayPlanningHtml();
  }

  /* ---- contact ---- */
  function pContact() {
    var c = S.contact, rows = [["phone", "Telephone", SITE.phone, SITE.phoneHref, false], ["message-circle", "WhatsApp", SITE.phone, waUrl(), true], ["mail", "Reservations email", SITE.email, "mailto:" + SITE.email, false], ["map-pin", "Address", SITE.address, "", false]];
    return pageHeader({ eyebrow: "Contact", title: "We would love to hear from you.", desc: "Reach the reservations team by phone, WhatsApp or email." }) +
      '<section class="section"><div class="container"><div class="contact-grid"><div class="min-w-0"><ul class="contact-list">' +
      rows.map(function (r) { return "<li><span class=\"ico-circle\">" + icon(r[0]) + '</span><div class="min-w-0"><p class="eyebrow">' + r[1] + "</p>" + (r[3] ? '<a href="' + esc(r[3]) + '"' + (r[4] ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + esc(r[2]) + "</a>" : "<p>" + esc(r[2]) + "</p>") + "</div></li>"; }).join("") +
      '</ul><div class="mt-8">' + btn("Get directions", { href: directionsUrl(), ext: true, v: "dark" }) + '</div></div><div class="min-w-0">' + contactForm(c) + "</div></div>" +
      '<div class="mt-16">' + mapBox("preview", "h-380") + "</div></div></section>";
  }
  function contactForm(c) {
    if (c.done) return '<div class="done-card" role="status">' + icon("check-circle") + "<h3>" + (c.sent ? "Message sent" : "Message not delivered") + "</h3><p>" + (c.sent ? "Thank you. Our reservations team has received your message and will reply shortly. For anything urgent, use WhatsApp or phone." : "We could not deliver your message online, so it was only kept in this browser and <strong>has not been sent</strong>. Please contact the team now by WhatsApp, phone or email.") + "</p>" +
      '<div class="row">' + btn("Send on WhatsApp", { href: waUrl("Hello Jumeirah Palms & Resort. This is " + c.v.name + ".\n" + c.v.message), ext: true }) + btn("Write another", { v: "outline", act: "contact-again" }) + "</div></div>";
    return '<form class="form-card" data-form="contact" novalidate aria-label="Contact enquiry form"><h3>Send an enquiry</h3>' +
      field({ label: "Full name", req: true, path: "contact.v.name", err: c.e.name, ac: "name" }) +
      '<div class="form-grid cols-2">' + field({ label: "Email", req: true, type: "email", path: "contact.v.email", err: c.e.email, ac: "email" }) + field({ label: "Phone (optional)", type: "tel", path: "contact.v.phone", err: c.e.phone, ac: "tel" }) + "</div>" +
      field({ label: "Message", req: true, tag: "textarea", path: "contact.v.message", err: c.e.message, ph: "Dates, guests, questions…" }) +
      notice(fbReady() ? "Your message goes straight to our reservations team." : "You appear to be offline. Please reach us on WhatsApp or email.") + "<div>" + btn("Submit enquiry", { type: "submit", size: "lg" }) + "</div></form>";
  }

  /* ---- FAQ ---- */
  function pFaq() {
    return pageHeader({ eyebrow: "FAQ", title: "Good to know.", desc: "Answers to common questions about your stay." }) +
      '<section class="section"><div class="container narrow-4"><div class="faq">' + FAQS.map(function (f) {
        var open = S.faqOpen === f.id;
        return '<div><h3><button type="button" aria-expanded="' + open + '" aria-controls="faq-' + f.id + '" data-act="faq" data-id="' + f.id + '">' + esc(f.q) + icon("chevron-down") + '</button></h3><div id="faq-' + f.id + '" role="region" class="ans"' + (open ? "" : " hidden") + ">" + esc(f.a) + "</div></div>";
      }).join("") + '</div><div class="text-center mt-10"><p class="small muted">Still have a question?</p><div class="mt-4">' + btn("Contact us", { href: "#/contact" }) + "</div></div></div></section>";
  }

  /* ---- legal ---- */
  function pPrivacy() {
    return pageHeader({ eyebrow: "Legal", title: "Privacy policy." }) + '<section class="section"><div class="container narrow-3"><div class="legal">' +
      notice("Draft template. Management and legal counsel must review and approve this text before launch, including compliance with the Kenya Data Protection Act, 2019.") +
      "<h2>Information we may collect</h2><p>When you contact us or make an enquiry we may collect your name, email address, telephone or WhatsApp number, country and any details you choose to share about your stay.</p>" +
      "<h2>How we use it</h2><p>We use this information to respond to enquiries, discuss availability and rates, and arrange your stay. We do not sell personal information.</p>" +
      "<h2>How we use your details</h2><p>When you submit a booking request or enquiry, the details you enter (name, email, phone, stay dates and requests) are sent to our database, provided by Google Firebase, and are visible only to authorised Jumeirah Palms &amp; Resort staff. We use them to respond to you and manage your stay.</p>" +
      '<h2>Your choices</h2><p>You may ask us to access, correct or delete your information by contacting <a href="mailto:' + SITE.email + '">' + SITE.email + "</a>.</p>" +
      "<h2>Third-party services</h2><p>Maps are provided by Google Maps and WhatsApp links open WhatsApp. Those services have their own privacy policies.</p></div></div></section>";
  }
  function pTerms() {
    return pageHeader({ eyebrow: "Legal", title: "Terms & conditions." }) + '<section class="section"><div class="container narrow-3"><div class="legal">' +
      notice("Draft template. Management and legal counsel must review and approve these terms before launch.") +
      "<h2>Reservations</h2><p>A reservation is confirmed only when Jumeirah Palms &amp; Resort replies to you directly and confirms it. Estimates shown on this website are not live availability and are not confirmed prices.</p>" +
      "<h2>Check-in and checkout</h2><p>Check-in: " + POLICY.checkIn + ". Checkout: " + POLICY.checkOut + ".</p>" +
      "<h2>Deposit</h2><p>A refundable security deposit may apply: " + POLICY.deposit + ".</p>" +
      "<h2>Conduct</h2><p>Parties: " + POLICY.parties + ". Guests are responsible for damage to the property during their stay.</p>" +
      "<h2>Transfers and extras</h2><p>Airport transfers: " + POLICY.transfers + ".</p>" +
      "<h2>Cancellation</h2><p>Cancellation terms depend on your dates and rate, and are shared with your reservation confirmation.</p>" +
      "<h2>Currency</h2><p>Prices are set in Kenya shillings. USD values are approximate and shown for convenience.</p></div></div></section>";
  }

  /* ---- booking ---- */
  function bookingBreakdown() {
    var d = S.draft, a = findAcc(d.accommodationId);
    if (!a || validateStay(d.checkIn, d.checkOut)) return null;
    return calculateBreakdown({ rates: a.rates, checkIn: d.checkIn, checkOut: d.checkOut, rooms: d.rooms, addOns: d.addOns });
  }
  function pBooking() {
    var d = S.draft, a = findAcc(d.accommodationId), b = bookingBreakdown(), today = todayISO();
    var guests = d.adults + d.children, over = a ? guests > a.capacity * d.rooms : false;
    var steps = ["Reservation", "Guest details", "Review"];
    var h = pageHeader({ eyebrow: "Reservation", title: "Reserve your stay.", desc: "Choose your dates and residence, then send your reservation request to our team." }) +
      '<section class="section" style="padding:64px 0"><div class="container"><ol class="steps" aria-label="Booking steps">' + steps.map(function (s, i) {
        return '<li class="' + (i === S.step ? "cur" : i < S.step ? "done" : "") + '"' + (i === S.step ? ' aria-current="step"' : "") + ">" + (i < S.step ? icon("check") : "<span>" + (i + 1) + "</span>") + " " + s + "</li>";
      }).join("") + '</ol><div class="booking-grid"><div class="panel"><div style="margin-bottom:32px">' + notice(fbReady() ? "This is a reservation <b>request</b>. It does not check live availability, does not take payment, and is not confirmed until our team replies to you." : "You appear to be offline. Your request will be kept on this device; please also send it to us on WhatsApp.") + "</div>";

    if (S.step === 0) {
      h += '<div class="stack-6"><h2>Reservation</h2>' +
        field({ label: "Accommodation", req: true, tag: "select", path: "draft.accommodationId", rr: true, opts: [["", "Select an accommodation…"]].concat(visibleAcc().map(function (x) { return [x.id, x.name]; })) }) +
        '<div class="form-grid cols-2">' + field({ label: "Check-in", req: true, type: "date", path: "draft.checkIn", min: today, rr: true }) + field({ label: "Check-out", req: true, type: "date", path: "draft.checkOut", min: d.checkIn ? addDays(d.checkIn, 1) : today, rr: true }) + "</div>" +
        '<div class="form-grid cols-3">' + counter("Adults", "draft.adults", 1, MAX_ADULTS) + counter("Children", "draft.children", 0, MAX_CHILDREN) + counter("Rooms", "draft.rooms", 1, MAX_ROOMS) + "</div>" +
        (over && a ? '<p class="err-text">Your party of ' + guests + " may exceed the listed occupancy (" + esc(a.capacityLabel) + "). The resort will confirm what is possible.</p>" : "") +
        '<fieldset><legend class="eyebrow" style="margin-bottom:12px;display:block">Optional add-ons</legend><div class="stack-5" style="gap:12px">' +
        Object.keys(ADD_ONS).map(function (k) {
          var x = ADD_ONS[k];
          return '<label class="addon"><span><input type="checkbox" data-bind="draft.addOns.' + k + '" data-rr' + (d.addOns[k] ? " checked" : "") + '><span><b>' + x.label + "</b><small>" + x.note + "</small></span></span><span class=\"small\" style=\"font-weight:600\">" + fmt(x.price) + "</span></label>";
        }).join("") + "</div></fieldset>" +
        (S.stayError ? '<p role="alert" class="err-text">' + esc(S.stayError) + "</p>" : "") + "<div>" + btn("Continue", { size: "lg", act: "step0" }) + "</div></div>";
    } else if (S.step === 1) {
      var e = S.guestErrors;
      var guestPrompt = S.auth.status === "guest" ? '<p class="auth-prefilled">' + icon("check-circle") + ' Saved guest profile loaded. <a href="#/account">Manage your details</a>.</p>' : '<p class="auth-prefilled">Already have an account? <a href="#/account?next=/booking">Sign in to autofill your details</a> or <a href="#/account?next=/booking" data-act="guest-open-signup">create an account</a>.</p>';
      h += '<div class="stack-5"><h2>Guest details</h2>' + guestPrompt + field({ label: "Full name", req: true, path: "draft.guest.fullName", err: e.fullName, ac: "name" }) +
        '<div class="form-grid cols-2">' + field({ label: "Email", req: true, type: "email", path: "draft.guest.email", err: e.email, ac: "email" }) + field({ label: "Phone number", req: true, type: "tel", path: "draft.guest.phone", err: e.phone, ac: "tel" }) +
        field({ label: "WhatsApp number", type: "tel", path: "draft.guest.whatsapp", err: e.whatsapp, hint: "Optional. Leave blank if the same as phone." }) + field({ label: "Country", req: true, path: "draft.guest.country", err: e.country, ac: "country-name" }) + "</div>" +
        field({ label: "Special requests", tag: "textarea", path: "draft.guest.specialRequests", err: e.specialRequests }) +
        '<div class="flex flex-wrap gap-3">' + btn("Back", { v: "outline", act: "step-back", attrs: ' data-to="0"' }) + btn("Review", { size: "lg", act: "step1" }) + "</div></div>";
    } else if (a && b) {
      var g = d.guest, plural = function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); };
      var rows = [["Accommodation", a.name], ["Dates", formatDate(d.checkIn) + " to " + formatDate(d.checkOut)], ["Nights", String(b.nights)],
        ["Guests", plural(d.adults, "adult") + ", " + d.children + " child" + (d.children === 1 ? "" : "ren") + " · " + plural(d.rooms, "room")],
        ["Guest", g.fullName], ["Contact", g.email + " · " + g.phone], ["Country", g.country], ["Add-ons", b.addOnLines.length ? b.addOnLines.map(function (l) { return l.label; }).join(", ") : "None"]];
      h += '<div class="stack-6"><h2>Review your request</h2><dl class="kv">' + rows.map(function (r) { return '<div><dt class="eyebrow">' + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>" +
        (g.specialRequests ? '<p style="border:1px solid rgba(22,22,22,.1);border-radius:16px;padding:16px" class="small"><span class="eyebrow" style="display:block">Special requests</span>' + esc(g.specialRequests) + "</p>" : "") +
        '<p class="big-price">' + fmt(b.total) + " <small>estimated total</small></p>" + notice("No payment is requested or taken here. Our team will confirm availability and arrange payment with you directly.") +
        '<div class="flex flex-wrap gap-3">' + btn("Back", { v: "outline", act: "step-back", attrs: ' data-to="1"' }) + btn(S.busy ? "Creating summary…" : "Create booking request summary", { size: "lg", act: "submit-booking", disabled: S.busy }) + "</div></div>";
    } else {
      h += '<div class="stack-6"><h2>Review your request</h2><p class="muted">Please go back and choose an accommodation and valid dates.</p><div>' + btn("Back to start", { v: "outline", act: "step-back", attrs: ' data-to="0"' }) + "</div></div>";
    }
    h += "</div>" + estimateSide(a, b) + "</div></div></section>";
    return h;
  }
  function estimateSide(a, b) {
    var d = S.draft;
    var h = '<aside class="estimate-side on-dark" aria-label="Price summary"><h2>Your estimate</h2>' + (a ? '<p class="small mt-2" style="color:rgba(255,255,255,.7)">' + esc(a.name) + "</p>" : '<p class="small mt-2" style="color:rgba(255,255,255,.6)">Choose an accommodation to begin.</p>');
    if (b) {
      h += '<div class="rows"><p style="color:rgba(255,255,255,.6)">' + formatDate(d.checkIn) + " to " + formatDate(d.checkOut) + " · " + b.nights + " night" + (b.nights > 1 ? "s" : "") + " · " + d.rooms + " room" + (d.rooms > 1 ? "s" : "") + "</p>" +
        groupNights(b.nightly).map(function (g) { return '<div><span class="sub">' + g.nights + " x " + SEASON_LABELS[g.season] + " @ " + fmt(g.rate) + (d.rooms > 1 ? " x " + d.rooms : "") + "</span><span>" + fmt(g.nights * g.rate * d.rooms) + "</span></div>"; }).join("") +
        b.addOnLines.map(function (l) { return '<div><span class="sub">' + esc(l.label) + "</span><span>" + fmt(l.amount) + "</span></div>"; }).join("") +
        (b.discount > 0 ? '<div style="color:var(--gold)"><span>' + esc(b.discountLabel) + "</span><span>-" + fmt(b.discount) + "</span></div>" : "") +
        '<div class="total"><span class="eyebrow">' + (a && a.customQuotation ? "Estimate" : "Estimated total") + "</span><b>" + fmt(b.total) + "</b></div></div>";
    } else h += '<p class="small mt-5" style="color:rgba(255,255,255,.6)">Select dates to see a nightly breakdown.</p>';
    return h + '<p class="xs mt-5" style="line-height:1.6;color:rgba(255,255,255,.5)">Estimate only. Not live availability, not a confirmed price. No payment is taken.</p></aside>';
  }

  function pSummary() {
    var bk = readLocal("last-booking-request", null);
    var head = pageHeader({ eyebrow: "Booking request summary", title: "Request summary." });
    if (!bk) return head + '<div class="container text-center section"><p class="serif h-3xl">No booking request found.</p><p class="small muted mt-2">Start a request to see a summary here.</p><div class="mt-6">' + btn("Start a booking request", { href: "#/booking" }) + "</div></div>";
    var a = findAcc(bk.accommodationId), n = nightsBetween(bk.checkIn, bk.checkOut);
    var rows = [["Accommodation", a ? a.name : bk.accommodationId], ["Check-in", formatDate(bk.checkIn)], ["Check-out", formatDate(bk.checkOut)], ["Nights", String(n)],
      ["Guests", bk.adults + " adult" + (bk.adults > 1 ? "s" : "") + ", " + bk.children + " child" + (bk.children === 1 ? "" : "ren")], ["Rooms", String(bk.rooms)], ["Guest", bk.guest.fullName], ["Email", bk.guest.email], ["Phone", bk.guest.phone], ["WhatsApp", bk.guest.whatsapp || "Same as phone"], ["Country", bk.guest.country]];
    var msg = bookingWaMessage({ accName: a && a.name, checkIn: bk.checkIn, checkOut: bk.checkOut, adults: bk.adults, children: bk.children, price: fmt(bk.estimatedTotal), reference: bk.reference });
    return head + '<section class="section" style="padding:64px 0"><div class="container narrow-4"><div role="alert" class="demo-banner' + (bk.sent ? " ok" : "") + '">' + icon(bk.sent ? "check-circle" : "alert") + '<div><p class="t">' + (bk.sent ? "REQUEST RECEIVED — NOT YET CONFIRMED." : bk.mode === "cloud" ? "REQUEST NOT DELIVERED." : "NOT SENT.") + '</p><p class="d">' + (bk.sent ? "Our reservations team has your request and will confirm availability and payment details by email or WhatsApp. Availability is not guaranteed until you receive our confirmation. No payment has been taken." : "We could not reach our system, so this request was only kept in your browser and <strong>has not been received</strong> by Jumeirah Palms &amp; Resort. Please send it to the team with the WhatsApp button below.") + '</p></div></div>' +
      '<div class="panel mt-8" style="padding:28px"><div class="flex flex-wrap items-end justify-between gap-4"><div><p class="eyebrow">Reference</p><p class="serif" style="font-size:2.25rem">' + esc(bk.reference) + '</p></div><div style="text-align:right"><p class="eyebrow">Request status</p><p class="small" style="font-weight:600;text-transform:uppercase;letter-spacing:.1em">' + (bk.sent ? "Received · awaiting confirmation" : "Not submitted") + '</p></div></div>' +
      '<dl class="kv mt-8">' + rows.map(function (r) { return '<div><dt class="eyebrow">' + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + '</dl><p class="mt-8" style="border-top:1px solid rgba(22,22,22,.1);padding-top:24px"><span class="eyebrow" style="display:block">Estimated price</span><span class="big-price" style="font-size:3rem">' + fmt(bk.estimatedTotal) + '</span> <span class="xs muted">estimate, not a confirmed price</span></p>' +
      '<div class="flex flex-wrap gap-3 mt-8">' + btn("Send WhatsApp enquiry", { href: waUrl(msg), ext: true }) + btn("Back to accommodations", { v: "outline", href: "#/accommodations", act: "reset-draft" }) + btn("Print", { v: "ghost", act: "print" }) + "</div></div></div></section>";
  }

  /* ---------------------------------------------------------
     7b. STAFF / ADMIN / OWNER PORTAL  (#/staff)
         staff = operations · admin = + team, rates, activity · owner = + insights
     --------------------------------------------------------- */
  var seen = { sig: null, b: 0, e: 0 };
  var cloudInit = false;
  S.auth = { status: "loading", user: null, profile: null, err: null, busy: false };
  function isStaffRoute() { return route.parts[0] === "staff"; }
  function staffMode() { return fbReady() ? "cloud" : (window.JPFB_FAILED ? "unavailable" : "wait"); }
  function staffRole() { return S.auth.profile ? S.auth.profile.role : null; }
  function staffRank() { return ROLE_RANK[staffRole()] || 0; }
  function staffName() { return (S.auth.profile && (S.auth.profile.name || S.auth.profile.email)) || (S.auth.user && S.auth.user.email) || ""; }
  function kes(n) { return "KES " + Math.round(n || 0).toLocaleString("en-KE"); }
  function kesShort(n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(Math.round(n)); }

  var STATUS = { pending: "Pending", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" };
  var ENQ_STATUS = { "new": "New", replied: "Replied", closed: "Closed" };
  var ROLE_LABEL = { staff: "Staff / worker", admin: "Admin", owner: "Owner" };
  var STAFF_TABS = [
    ["dashboard", "Dashboard", "layout", 1], ["reservations", "Reservations", "calendar-check", 1], ["calendar", "Calendar", "calendar", 1], ["enquiries", "Guest enquiries", "mail", 1], ["chat", "Client chat", "message-square", 1],
    ["insights", "Executive analytics", "bar-chart", 3], ["team", "Team & permissions", "users", 2], ["approvals", "Access requests", "shield", 2], ["rates", "Rates & prices", "sliders", 2], ["photos", "Photos & gallery", "images", 2], ["activity", "Activity log", "activity", 2]
  ];
  var PAY_METHODS = ["M-Pesa", "Cash", "Card", "Bank transfer", "Other"];

  function badge(st, label) { return '<span class="s-badge s-' + esc(st) + '">' + esc(label || st) + "</span>"; }
  function fmtStamp(v) {
    if (!v) return "";
    var d = new Date(v); if (isNaN(d)) return esc(v);
    return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }
  function waPhone(p) {
    var d = String(p || "").replace(/[^\d+]/g, "");
    if (d.charAt(0) === "+") return d.slice(1);
    if (d.charAt(0) === "0") return "254" + d.slice(1);
    return d;
  }
  function waTo(phone, msg) { return "https://wa.me/" + waPhone(phone) + "?text=" + encodeURIComponent(msg); }

  function toast(msg) {
    var box = $("#toasts"); if (!box) { box = document.createElement("div"); box.id = "toasts"; document.body.appendChild(box); }
    var t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    box.appendChild(t);
    setTimeout(function () { t.classList.add("out"); }, 5200); setTimeout(function () { t.remove(); }, 5800);
  }
  function beep() {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var c = new C(), o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.value = 880; g.gain.value = 0.06; o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + 0.18); setTimeout(function () { c.close(); }, 400);
    } catch (e) { /* ignore */ }
  }
  function desktopNotify(title, body) {
    try { if ("Notification" in window && Notification.permission === "granted") new Notification(title, { body: body }); } catch (e) { /* ignore */ }
  }
  function logAct(action, ref, detail) {
    Data.logActivity({ at: new Date().toISOString(), by: staffName(), role: staffRole() || "", action: action, ref: ref || "", detail: detail || "" });
  }

  /* ---- money helpers ---- */
  function paidOf(b) { return (b.payments || []).reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0); }
  function balanceOf(b) { return Math.max(0, (b.estimatedTotal || 0) - paidOf(b)); }
  function bookingLines(b) {
    var a = findAcc(b.accommodationId), lines = [];
    if (b.pricing && b.pricing.lines) return b.pricing;
    if (a && b.checkIn && b.checkOut) {
      var br = calculateBreakdown({ rates: a.rates, checkIn: b.checkIn, checkOut: b.checkOut, rooms: b.rooms || 1, addOns: b.addOns || {} });
      groupNights(br.nightly).forEach(function (g) { lines.push({ label: g.nights + " night" + (g.nights > 1 ? "s" : "") + " · " + SEASON_LABELS[g.season] + " @ " + kes(g.rate) + ((b.rooms || 1) > 1 ? " x " + b.rooms + " rooms" : ""), amount: g.nights * g.rate * (b.rooms || 1) }); });
      br.addOnLines.forEach(function (l) { lines.push({ label: l.label, amount: l.amount }); });
      if (br.discount > 0) lines.push({ label: br.discountLabel, amount: -br.discount });
    }
    return { lines: lines, total: b.estimatedTotal };
  }

  /* ---- guest and team identity helpers ---- */
  function authProviderButtons(context) {
    return '<div class="auth-provider-grid" aria-label="Alternative sign-in methods">' +
      '<button type="button" class="auth-provider" data-auth-provider="google" data-auth-context="' + esc(context) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.06-3.72 1.06-2.86 0-5.28-1.93-6.15-4.52H2.17v2.84A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.85 14.12A6.6 6.6 0 0 1 5.5 12c0-.74.13-1.46.35-2.12V7.04H2.17A11 11 0 0 0 1 12c0 1.78.43 3.46 1.17 4.96l3.68-2.84Z"/><path fill="#EA4335" d="M12 5.36c1.62 0 3.07.56 4.21 1.67l3.16-3.16C17.45 2.22 14.97 1 12 1a11 11 0 0 0-9.83 6.04l3.68 2.84C6.72 7.29 9.14 5.36 12 5.36Z"/></svg><span>Continue with Google</span></button>' +
      '<button type="button" class="auth-provider" data-auth-provider="apple" data-auth-context="' + esc(context) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.98c.02 2.1 1.84 2.8 1.86 2.81-.02.05-.29 1.01-.96 2-.58.86-1.18 1.72-2.13 1.74-.93.02-1.23-.56-2.29-.56-1.06 0-1.39.54-2.27.58-.91.04-1.6-.93-2.18-1.79-1.19-1.73-2.1-4.88-.88-7.01.6-1.06 1.67-1.73 2.83-1.75.88-.02 1.71.61 2.26.61.55 0 1.58-.75 2.67-.64.46.02 1.75.19 2.58 1.42-.07.04-1.54.9-1.53 2.59ZM14.62 6.95c.48-.58.8-1.38.71-2.18-.69.03-1.52.46-2.02 1.04-.44.51-.83 1.33-.73 2.11.77.06 1.56-.39 2.04-.97Z"/></svg><span>Continue with Apple</span></button>' +
      '<button type="button" class="auth-provider" data-auth-provider="microsoft" data-auth-context="' + esc(context) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#F25022" d="M2 2h9.2v9.2H2z"/><path fill="#7FBA00" d="M12.8 2H22v9.2h-9.2z"/><path fill="#00A4EF" d="M2 12.8h9.2V22H2z"/><path fill="#FFB900" d="M12.8 12.8H22V22h-9.2z"/></svg><span>Continue with Microsoft</span></button>' +
      '<button type="button" class="auth-provider" data-auth-provider="facebook" data-auth-context="' + esc(context) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.86v-8.4H7.08V12h3.04V9.36c0-3 1.79-4.66 4.52-4.66 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.95.92-1.95 1.86V12h3.32l-.53 3.46h-2.79v8.4A12 12 0 0 0 24 12z"/></svg><span>Continue with Facebook</span></button>' +
      '</div><p class="auth-provider-note">Google, Apple, Microsoft and Facebook need to be enabled and configured in Firebase Authentication before their buttons can sign users in.</p>';
  }
  function authDivider() { return '<div class="auth-divider"><span>or continue with email</span></div>'; }
  function applyGuestProfile(p) {
    p = p || {}; S.guest.profile = p;
    S.guest.name = p.name || p.displayName || S.guest.name || "";
    S.guest.email = p.email || (S.auth.user && S.auth.user.email) || S.guest.email || "";
    S.guest.phone = p.phone || S.guest.phone || ""; S.guest.whatsapp = p.whatsapp || S.guest.whatsapp || "";
    S.guest.country = p.country || S.guest.country || "Kenya";
    S.guest.rating = Math.max(0, Math.min(5, Number(p.rating) || 0));
    S.guest.ratingSaved = S.guest.rating > 0;
    S.draft.guest.fullName = S.guest.name; S.draft.guest.email = S.guest.email;
    S.draft.guest.phone = S.guest.phone; S.draft.guest.whatsapp = S.guest.whatsapp; S.draft.guest.country = S.guest.country;
  }
  function guestAccountPage() {
    var g = S.guest, signed = !!S.auth.user && S.auth.status === "guest";
    if (S.auth.user && S.auth.profile && ROLE_RANK[S.auth.profile.role]) return '<section class="auth-page"><div class="auth-card"><p class="eyebrow">TEAM ACCOUNT</p><h1>You are signed in to the team system.</h1><p class="small muted mt-3">Your current account has ' + esc(ROLE_LABEL[S.auth.profile.role] || S.auth.profile.role) + ' access. Use the staff portal to open your workspace.</p><div class="mt-6">' + btn("Open staff portal", { href: "#/staff" }) + ' ' + btn("Sign out", { v: "outline", act: "guest-logout" }) + '</div></div></section>';
    if (S.auth.user && S.auth.status === "loading") return '<section class="auth-page"><div class="auth-card"><p class="eyebrow">GUEST ACCOUNT</p><h1>Loading your details…</h1><p class="small muted mt-3">Connecting securely to your saved guest profile.</p></div></section>';
    if (signed) return '<section class="auth-page"><div class="auth-card"><p class="eyebrow">YOUR JUMEIRAH PALMS ACCOUNT</p><h1>Welcome back.</h1><p class="small muted mt-2">Your guest details are saved securely and can be filled into future reservation requests.</p><form data-form="guest-profile" class="auth-form mt-6" novalidate>' +
      field({ label: "Full name", req: true, path: "guest.name", ac: "name" }) + field({ label: "Email address", type: "email", path: "guest.email", ac: "email" }) +
      '<div class="form-grid cols-2">' + field({ label: "Phone number", type: "tel", path: "guest.phone", ac: "tel" }) + field({ label: "WhatsApp number", type: "tel", path: "guest.whatsapp", ac: "tel" }) + '</div>' +
      field({ label: "Country", path: "guest.country", ac: "country-name" }) + (g.err ? '<p class="err-text" role="alert">' + esc(g.err) + '</p>' : '') +
      '<div class="flex flex-wrap gap-3">' + btn(g.busy ? "Saving…" : "Save guest details", { type: "submit", disabled: g.busy }) + btn("Continue booking", { v: "outline", href: "#/booking" }) + btn("Sign out", { v: "ghost", act: "guest-logout" }) + '</div></form></div></section>';
    var signup = g.mode === "signup";
    return '<section class="auth-page"><div class="auth-card"><a class="auth-back" href="#/">← Back to Jumeirah Palms</a><p class="eyebrow">GUEST ACCOUNT · NYALI</p><h1>' + (signup ? 'Create your guest account.' : 'Welcome back.') + '</h1><p class="small muted mt-2">' + (signup ? 'Save your details once and make future reservation requests faster.' : 'Sign in to use your saved guest details when making a reservation.') + '</p>' + authProviderButtons("guest") + authDivider() +
      '<form data-form="' + (signup ? 'guest-signup' : 'guest-login') + '" class="auth-form" novalidate>' +
      (signup ? field({ label: "Full name", req: true, path: "guest.name", ac: "name", err: g.errName }) : '') +
      field({ label: "Email address", req: true, type: "email", path: "guest.email", ac: "email" }) +
      (signup ? '<div class="form-grid cols-2">' + field({ label: "Phone number", type: "tel", path: "guest.phone", ac: "tel" }) + field({ label: "WhatsApp number", type: "tel", path: "guest.whatsapp", ac: "tel" }) + '</div>' + field({ label: "Country", path: "guest.country", ac: "country-name" }) : '') +
      field({ label: "Password", req: true, type: "password", path: "guest.password", ac: signup ? "new-password" : "current-password", err: g.errPassword, hint: signup ? "Use at least 8 characters." : "" }) +
      (g.err ? '<p class="err-text" role="alert">' + esc(g.err) + '</p>' : '') + btn(g.busy ? "Please wait…" : (signup ? "Create guest account" : "Sign in"), { type: "submit", size: "lg", block: true, disabled: g.busy }) +
      '</form><p class="auth-switch">' + (signup ? 'Already registered? <a href="#/account" data-act="guest-mode" data-mode="login">Sign in</a>' : 'New to Jumeirah Palms? <a href="#/account" data-act="guest-mode" data-mode="signup">Create an account</a>') + '</p><p class="auth-privacy">Your profile is private to your account. It is used to prefill your own booking details.</p></div></section>';
  }
  function teamAccessPage() {
    var a = S.staff.apply, signed = !!S.auth.user;
    if (signed && S.auth.profile && ROLE_RANK[S.auth.profile.role]) { location.hash = "#/staff"; return connecting(); }
    return '<section class="auth-page auth-team-page"><div class="auth-card"><a class="auth-back" href="#/staff">← Back to team sign in</a><p class="eyebrow">TEAM ACCESS APPLICATION</p><h1>Request resort access.</h1><p class="small muted mt-2">Create your sign-in or use Google, Apple, Microsoft or Facebook. Every new team account stays locked until an administrator or owner approves it.</p>' +
      (signed ? '<div class="auth-account-hint">Signed in as <b>' + esc(S.auth.user.email || '') + '</b>. Submit your requested access level below.</div>' : authProviderButtons("team")) +
      (!signed ? authDivider() : '') + '<form data-form="team-register" class="auth-form mt-6" novalidate>' +
      field({ label: "Full name", req: true, path: "staff.apply.name", ac: "name" }) +
      (signed ? '<p class="auth-prefilled">Account email: <b>' + esc(S.auth.user.email || '') + '</b></p>' : field({ label: "Work email address", req: true, type: "email", path: "staff.apply.email", ac: "email" })) +
      field({ label: "Requested role", tag: "select", path: "staff.apply.role", opts: [["staff", "Staff / worker"], ["admin", "Administrator"], ["owner", "Owner"]] }) +
      (!signed ? field({ label: "Create password", req: true, type: "password", path: "staff.apply.password", ac: "new-password", hint: "At least 8 characters. Your account remains inactive until approval." }) : '') +
      (a.err ? '<p class="err-text" role="alert">' + esc(a.err) + '</p>' : '') + btn(a.busy ? "Submitting request…" : (signed ? "Submit access request" : "Create account & request access"), { type: "submit", block: true, size: "lg", disabled: a.busy }) +
      '</form><p class="auth-privacy">Submitting a request does not grant access. Admins may approve staff accounts; admin and owner roles require owner approval.</p></div></section>';
  }

  /* ---- login / gates ---- */
  function connecting() { return '<section class="s-login"><div class="s-login-card text-center">' + logo("dark") + '<p class="small muted mt-6" role="status">Connecting to the secure reservations system…</p></div></section>'; }
  function staffUnavailable() { return '<section class="s-login"><div class="s-login-card"><div class="s-login-logo">' + logo("dark") + '</div><p class="eyebrow">SECURE TEAM ACCESS</p><h1>Portal temporarily unavailable</h1><p class="small muted mt-3">The secure sign-in service could not be reached. Staff, admin and owner access is disabled until Firebase Authentication reconnects. This protects private resort information.</p><div class="mt-6">' + notice("Check the Firebase configuration and network connection, then reload this page. The public guest website remains available.") + '</div><div class="mt-6">' + btn("Try again", { act: "staff-retry" }) + ' <a class="btn btn-outline" href="#/">Guest website</a></div></div></section>'; }
  function staffLogin() {
    var st = S.staff;
    return '<section class="s-login"><div class="s-login-card"><div class="s-login-logo">' + logo("dark") + '</div><p class="eyebrow">SECURE TEAM ACCESS</p><h1>Welcome back.</h1><p class="small muted mt-2">Sign in with your authorised resort account. Your assigned role automatically opens the correct workspace.</p>' +
      authProviderButtons("staff") + authDivider() +
      '<form data-form="staff-login" novalidate class="mt-6" style="display:grid;gap:16px">' +
      field({ label: "Work email", type: "email", path: "staff.email", ac: "username" }) +
      field({ label: "Password", type: "password", path: "staff.pass", err: st.err, ac: "current-password" }) +
      btn(S.auth.busy ? "Signing in…" : "Sign in", { type: "submit", block: true, size: "lg", disabled: S.auth.busy }) + "</form>" +
      '<p class="xs mt-4"><a href="#" data-act="staff-reset" class="gold-deep-text" style="text-decoration:underline">Forgot your password?</a></p>' +
      '<p class="auth-switch">New team member? <a href="#/team-access">Request an account</a></p>' +
      '<div class="mt-6">' + notice("Staff, administrator and owner accounts are activated only after approval by the authorised management team.") + '</div><p class="xs mt-6 text-center"><a href="#/">← Back to the guest website</a></p></div></section>';
  }
  function pendingTeamApproval() {
    var r = S.auth.request || {};
    return '<section class="s-login"><div class="s-login-card"><div class="s-login-logo">' + logo("dark") + '</div><p class="eyebrow">APPLICATION RECEIVED</p><h1>Awaiting approval.</h1><p class="small muted mt-3" style="line-height:1.75">Your team account has been created, but it cannot open the resort workspace until an administrator or owner reviews your request.</p><div class="auth-request-summary"><span>Account</span><b>' + esc(S.auth.user && S.auth.user.email || r.email || '') + '</b><span>Requested access</span><b>' + esc(ROLE_LABEL[r.requestedRole] || r.requestedRole || 'Team member') + '</b><span>Application status</span><b class="auth-status-pending">Pending review</b></div><p class="small muted mt-5">You can sign out and return later. Once approved, sign in again with the same account.</p><div class="mt-6">' + btn("Sign out", { v: "outline", act: "staff-logout" }) + ' <a class="btn btn-gold" href="#/">Guest website</a></div></div></section>';
  }
  var RULES_TEXT = "rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    function signedIn() {\n      return request.auth != null;\n    }\n\n    function userPath(uid) {\n      return /databases/$(database)/documents/users/$(uid);\n    }\n\n    function hasProfile() {\n      return signedIn() && exists(userPath(request.auth.uid));\n    }\n\n    function profile() {\n      return get(userPath(request.auth.uid)).data;\n    }\n\n    function active() {\n      return hasProfile() && profile().active == true;\n    }\n\n    function role() {\n      return active() ? profile().role : '';\n    }\n\n    function isStaff() {\n      return active() && role() in ['staff', 'admin', 'owner'];\n    }\n\n    function isAdmin() {\n      return active() && role() in ['admin', 'owner'];\n    }\n\n    function isOwner() {\n      return active() && role() == 'owner';\n    }\n\n    function validTeamRole(value) {\n      return value in ['staff', 'admin', 'owner'];\n    }\n\n    match /guestProfiles/{uid} {\n      // Guest profile data is private to that guest, even from resort management.\n      allow read, create, update, delete: if signedIn() && request.auth.uid == uid;\n    }\n\n    match /teamRequests/{uid} {\n      // An applicant can request access only for their own authenticated account.\n      allow create: if signedIn()\n                    && request.auth.uid == uid\n                    && request.resource.data.uid == uid\n                    && request.resource.data.status == 'pending'\n                    && validTeamRole(request.resource.data.requestedRole)\n                    && request.resource.data.email is string\n                    && request.resource.data.email.size() > 3\n                    && request.resource.data.email.size() < 255\n                    && request.resource.data.name is string\n                    && request.resource.data.name.size() > 0\n                    && request.resource.data.name.size() < 120;\n\n      allow read: if signedIn() && (request.auth.uid == uid || isAdmin());\n\n      // An applicant may resubmit only after a previous request was rejected.\n      allow update: if (\n                      signedIn()\n                      && request.auth.uid == uid\n                      && resource.data.status == 'rejected'\n                      && request.resource.data.status == 'pending'\n                      && validTeamRole(request.resource.data.requestedRole)\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['uid', 'name', 'email', 'requestedRole', 'provider', 'status', 'createdAt', 'updatedAt'])\n                    )\n                    || (\n                      isOwner()\n                      && request.resource.data.status in ['approved', 'rejected']\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'approvedRole', 'approvedAt', 'approvedBy', 'reviewedAt', 'reviewedBy', 'updatedAt'])\n                      && (request.resource.data.status != 'approved'\n                          || request.resource.data.approvedRole == resource.data.requestedRole)\n                    )\n                    || (\n                      isAdmin()\n                      && resource.data.requestedRole == 'staff'\n                      && request.resource.data.status in ['approved', 'rejected']\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'approvedRole', 'approvedAt', 'approvedBy', 'reviewedAt', 'reviewedBy', 'updatedAt'])\n                      && (request.resource.data.status != 'approved'\n                          || request.resource.data.approvedRole == 'staff')\n                    );\n\n      allow delete: if isOwner();\n    }\n\n    match /users/{uid} {\n      allow read: if signedIn() && (request.auth.uid == uid || isAdmin());\n\n      // The owner may bootstrap or assign any role. Admin-created accounts are\n      // provisioned by the callable Cloud Function; request approvals are atomic.\n      allow create: if isOwner()\n                    || (\n                      isAdmin()\n                      && request.resource.data.role == 'staff'\n                      && getAfter(/databases/$(database)/documents/teamRequests/$(uid)).data.status == 'approved'\n                      && getAfter(/databases/$(database)/documents/teamRequests/$(uid)).data.approvedRole == 'staff'\n                      && getAfter(/databases/$(database)/documents/teamRequests/$(uid)).data.approvedBy == request.auth.uid\n                    );\n\n      allow update: if isOwner()\n                    || (\n                      isAdmin()\n                      && resource.data.role == 'staff'\n                      && request.resource.data.role == 'staff'\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['active', 'name'])\n                    );\n\n      allow delete: if isOwner();\n    }\n\n    match /bookings/{id} {\n      // Public guests may submit a pending request; it is not a confirmed booking.\n      allow create: if request.resource.data.status == 'pending'\n                    && request.resource.data.reference == id\n                    && request.resource.data.guest.fullName is string\n                    && request.resource.data.guest.fullName.size() < 120;\n\n      allow read: if isStaff();\n\n      // Staff can process operational fields. Financial and pricing changes are\n      // restricted to administrators and the owner.\n      allow update: if isAdmin()\n                    || (\n                      isStaff()\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'notes', 'updatedAt'])\n                    );\n\n      allow delete: if isAdmin();\n    }\n\n    match /enquiries/{id} {\n      allow create: if request.resource.data.status == 'new'\n                    && request.resource.data.message is string\n                    && request.resource.data.message.size() < 2000;\n\n      allow read: if isStaff();\n\n      allow update: if isAdmin()\n                    || (\n                      isStaff()\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'updatedAt'])\n                    );\n\n      allow delete: if isAdmin();\n    }\n\n    match /activity/{id} {\n      allow create: if isStaff();\n      allow read: if isAdmin();\n    }\n\n    match /settings/{doc} {\n      allow read: if true;\n      allow write: if isAdmin();\n    }\n  }\n}";
  function noAccess() {
    var u = S.auth.user || {}, req = S.auth.request || null;
    if (req && req.status === "pending") return pendingTeamApproval();
    var rejected = req && req.status === "rejected";
    return '<section class="s-login"><div class="s-login-card" style="max-width:640px"><div class="s-login-logo">' + logo("dark") + '</div><p class="eyebrow">SECURE TEAM ACCESS</p><h1>' + (rejected ? 'Request needs review.' : 'Team access not approved.') + '</h1>' +
      '<p class="small mt-3" style="line-height:1.7">You are signed in as <b>' + esc(u.email || '') + '</b>, but this account does not currently have an active resort role. A Google or Apple sign-in alone never grants staff, admin or owner access.</p>' +
      (S.auth.err ? '<p class="xs muted mt-2">' + esc(S.auth.err) + '</p>' : '') +
      '<div class="mt-6">' + notice(rejected ? 'Your previous request was declined. You may submit a new request for management review.' : 'Submit a team access request. An administrator can approve staff access; administrator and owner roles require owner approval.') + '</div>' +
      '<div class="flex flex-wrap gap-3 mt-6"><a class="btn btn-gold" href="#/team-access">' + (rejected ? 'Submit another request' : 'Request team access') + '</a>' + btn("Sign out", { v: "outline", act: "staff-logout" }) + '</div>' +
      '<details class="mt-5"><summary class="small" style="cursor:pointer;font-weight:600">Initial owner setup</summary><p class="xs muted mt-3">For the first deployment only, the project owner must create the first authorised owner profile directly in Firebase Console (Firestore collection <b>users</b>, document ID equal to the owner Firebase Auth UID, role <b>owner</b>, active <b>true</b>). Normal team registrations use the approval queue.</p></details>' +
      '</div></section>';
  }

  /* ---- lists ---- */
  function staffFiltered() {
    var st = S.staff, q = (st.q || "").trim().toLowerCase();
    if (st.tab === "reservations") {
      return Data.listBookings().filter(function (b) {
        if (st.filter !== "all" && b.status !== st.filter) return false;
        if (!q) return true;
        var a = findAcc(b.accommodationId);
        return [b.reference, b.guest.fullName, b.guest.email, b.guest.phone, a && a.name].join(" ").toLowerCase().indexOf(q) > -1;
      });
    }
    return Data.listEnquiries().filter(function (x) {
      if (st.filter !== "all" && x.status !== st.filter) return false;
      return !q || [x.name, x.email, x.phone, x.message, x.type].join(" ").toLowerCase().indexOf(q) > -1;
    });
  }
  function staffListHtml() {
    var list = staffFiltered();
    if (S.staff.tab === "reservations") {
      if (!list.length) return '<div class="s-empty">' + icon("calendar") + "<p><b>No reservation requests" + (S.staff.filter !== "all" || S.staff.q ? " match" : " yet") + '.</b></p><p class="small muted">New requests from the guest website appear here instantly.</p></div>';
      var managementView = staffRank() >= 2;
      return '<div class="s-table"><div class="s-row s-head"><span>Reference</span><span>Guest</span><span>Accommodation</span><span>Stay</span><span>' + (managementView ? 'Total / paid' : 'Guest contact') + '</span><span>Status</span><span></span></div>' +
        list.map(function (b) {
          var a = findAcc(b.accommodationId), n = nightsBetween(b.checkIn, b.checkOut), paid = paidOf(b);
          var fifth = managementView ? '<span data-l="Total / paid">' + kes(b.estimatedTotal) + "<small>" + (paid ? "Paid " + kes(paid) : "No payment yet") + "</small></span>" : '<span data-l="Guest contact">' + esc(b.guest.phone || "Not supplied") + "<small>" + esc(b.guest.email || "") + "</small></span>";
          return '<div class="s-row' + (b.status === "pending" ? " is-new" : "") + '"><span data-l="Reference"><b>' + esc(b.reference) + '</b><small>' + fmtStamp(b.createdAt) + '</small></span>' +
            '<span data-l="Guest"><b>' + esc(b.guest.fullName) + "</b><small>" + esc(b.guest.phone) + "</small></span>" +
            '<span data-l="Accommodation">' + esc(a ? a.name : b.accommodationId) + "<small>" + b.rooms + " room" + (b.rooms > 1 ? "s" : "") + " · " + b.adults + "A " + b.children + "C</small></span>" +
            '<span data-l="Stay">' + formatDate(b.checkIn) + " → " + formatDate(b.checkOut) + "<small>" + n + " night" + (n > 1 ? "s" : "") + "</small></span>" +
            fifth + '<span data-l="Status">' + badge(b.status, STATUS[b.status]) + "</span>" +
            '<span class="s-act">' + btn("Open", { v: "dark", size: "sm", act: "staff-open", attrs: ' data-id="' + esc(b.reference) + '"' }) + "</span></div>";
        }).join("") + "</div>";
    }
    if (!list.length) return '<div class="s-empty">' + icon("message-square") + "<p><b>No enquiries" + (S.staff.filter !== "all" || S.staff.q ? " match" : " yet") + '.</b></p><p class="small muted">Contact-form and corporate enquiries from the guest website appear here.</p></div>';
    return '<div class="s-enq">' + list.map(function (x) {
      var wa = x.phone ? waTo(x.phone, "Hello " + x.name + ", this is Jumeirah Palms & Resort replying to your enquiry.") : "";
      return '<article class="s-card' + (x.status === "new" ? " is-new" : "") + '"><div class="flex items-center justify-between gap-3 flex-wrap"><div><b>' + esc(x.name) + '</b> <span class="xs muted">· ' + esc(String(x.type).replace("-", " ")) + " · " + fmtStamp(x.createdAt) + "</span></div>" + badge(x.status, ENQ_STATUS[x.status]) + "</div>" +
        '<p class="small mt-3" style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(x.message) + '</p><p class="xs muted mt-2">' + esc(x.email) + (x.phone ? " · " + esc(x.phone) : "") + "</p>" +
        '<div class="flex flex-wrap gap-2 mt-4">' + btn("Reply by email", { v: "outline", size: "sm", href: "mailto:" + x.email + "?subject=" + encodeURIComponent("Your enquiry to Jumeirah Palms & Resort") }) + (wa ? btn("WhatsApp", { v: "outline", size: "sm", href: wa, ext: true }) : "") +
        (x.status !== "replied" ? btn("Mark replied", { size: "sm", act: "enq-status", attrs: ' data-id="' + esc(x.id) + '" data-v="replied"' }) : "") +
        (x.status !== "closed" ? btn("Close", { v: "dark", size: "sm", act: "enq-status", attrs: ' data-id="' + esc(x.id) + '" data-v="closed"' }) : btn("Reopen", { v: "dark", size: "sm", act: "enq-status", attrs: ' data-id="' + esc(x.id) + '" data-v="new"' })) + "</div></article>";
    }).join("") + "</div>";
  }
  function listTools(filters) {
    var st = S.staff;
    return '<div class="s-tools"><div class="field s-search"><label class="sr-only" for="s-q">Search</label><input id="s-q" type="search" placeholder="Search name, reference, email, phone…" data-bind="staff.q" data-live value="' + esc(st.q) + '"></div><div class="pills sm">' +
      filters.map(function (f) { return '<button type="button" class="pill" aria-selected="' + (st.filter === f[0]) + '" data-act="staff-filter" data-id="' + f[0] + '">' + f[1] + "</button>"; }).join("") + '</div></div><div id="staff-list">' + staffListHtml() + "</div>";
  }

  /* ---- dashboard ---- */
  function miniList(items, empty) {
    if (!items.length) return '<p class="small muted" style="padding:14px 0">' + empty + "</p>";
    return '<ul class="s-mini">' + items.slice(0, 6).map(function (b) {
      var a = findAcc(b.accommodationId);
      return '<li><button type="button" data-act="staff-open" data-id="' + esc(b.reference) + '"><span><b>' + esc(b.guest.fullName) + "</b><small>" + esc(a ? a.name : "") + " · " + formatDate(b.checkIn, { day: "numeric", month: "short" }) + " → " + formatDate(b.checkOut, { day: "numeric", month: "short" }) + "</small></span>" + badge(b.status, STATUS[b.status]) + "</button></li>";
    }).join("") + "</ul>";
  }
  function operationsDashboardHtml() {
    var bs = Data.listBookings(), es = Data.listEnquiries(), today = todayISO();
    var pending = bs.filter(function (b) { return b.status === "pending"; });
    var arrivals = bs.filter(function (b) { return b.status === "confirmed" && b.checkIn === today; });
    var departures = bs.filter(function (b) { return (b.status === "confirmed" || b.status === "completed") && b.checkOut === today; });
    var inhouse = bs.filter(function (b) { return b.status === "confirmed" && b.checkIn <= today && b.checkOut > today; });
    var newEnquiries = es.filter(function (x) { return x.status === "new"; });
    var stats = [["Awaiting confirmation", pending.length, "calendar-clock"], ["Arrivals today", arrivals.length, "log-in"], ["Departures today", departures.length, "log-out"], ["Guests in house", inhouse.length, "bed-double"], ["New guest messages", newEnquiries.length, "message-circle"]];
    return '<div class="ops-summary-grid">' + stats.map(function (x) { return '<article class="ops-stat"><span class="ops-stat-icon">' + icon(x[2]) + '</span><p>' + x[0] + '</p><b>' + x[1] + '</b></article>'; }).join("") + '</div>' +
      '<div class="s-grid-2 mt-6"><section class="s-panel ops-panel"><div class="ops-panel-heading"><div><p class="eyebrow">NEEDS ATTENTION</p><h3>Reservations to review</h3></div><button type="button" class="ops-text-link" data-act="staff-tab" data-id="reservations">Open reservations →</button></div>' + miniList(pending.slice().reverse(), "No reservation requests are waiting for confirmation.") + '</section>' +
      '<section class="s-panel ops-panel"><div class="ops-panel-heading"><div><p class="eyebrow">GUEST COMMUNICATION</p><h3>New enquiries</h3></div><button type="button" class="ops-text-link" data-act="staff-tab" data-id="enquiries">Open inbox →</button></div>' +
      (newEnquiries.length ? '<ul class="ops-enquiry-list">' + newEnquiries.slice(0, 5).map(function (x) { return '<li><span><b>' + esc(x.name) + '</b><small>' + esc(x.type || "General enquiry") + ' · ' + fmtStamp(x.createdAt) + '</small></span><button type="button" data-act="staff-tab" data-id="enquiries">Review</button></li>'; }).join("") + '</ul>' : '<p class="small muted">No new guest messages.</p>') + '</section></div>' +
      '<div class="s-grid-2 mt-6"><section class="s-panel ops-panel"><div class="ops-panel-heading"><div><p class="eyebrow">CHECK-IN DESK</p><h3>Arrivals today</h3></div></div>' + miniList(arrivals, "No confirmed arrivals today.") + '</section>' +
      '<section class="s-panel ops-panel"><div class="ops-panel-heading"><div><p class="eyebrow">CHECK-OUT DESK</p><h3>Departures today</h3></div></div>' + miniList(departures, "No departures scheduled today.") + '</section></div>' +
      '<div class="ops-shift-note"><span>' + icon("clipboard-check") + '</span><div><b>Front desk reminder</b><p>Review guest details, confirm availability before changing a request to confirmed, and keep reservation notes up to date for the next shift.</p></div></div>';
  }
  function managementDashboardHtml() {
    var bs = Data.listBookings(), es = Data.listEnquiries(), today = todayISO();
    var active = bs.filter(function (b) { return b.status !== "cancelled"; });
    var pending = bs.filter(function (b) { return b.status === "pending"; });
    var arrivals = bs.filter(function (b) { return b.status === "confirmed" && b.checkIn === today; });
    var departures = bs.filter(function (b) { return (b.status === "confirmed" || b.status === "completed") && b.checkOut === today; });
    var inhouse = bs.filter(function (b) { return b.status === "confirmed" && b.checkIn <= today && b.checkOut > today; });
    var newEnquiries = es.filter(function (x) { return x.status === "new"; }).length;
    var stats = [["Active reservations", active.length], ["Awaiting review", pending.length], ["Arrivals today", arrivals.length], ["Departures today", departures.length], ["In-house stays", inhouse.length], ["New enquiries", newEnquiries]];
    return '<div class="s-stats s-stats-6 management-stats">' + stats.map(function (x) { return '<div class="s-stat"><p class="eyebrow">' + x[0] + '</p><p class="n">' + x[1] + '</p></div>'; }).join("") + '</div>' +
      '<div class="s-grid-2 mt-6"><section class="s-panel"><p class="eyebrow">RESERVATIONS</p><h3>Awaiting confirmation</h3>' + miniList(pending.slice().reverse(), "Nothing waiting for review.") + '</section>' +
      '<section class="s-panel"><p class="eyebrow">DAILY OPERATIONS</p><h3>Arrivals & departures</h3>' + miniList(arrivals.concat(departures).slice(0, 6), "No arrivals or departures scheduled today.") + '</section></div>' +
      '<div class="management-shortcuts mt-6"><button type="button" data-act="staff-tab" data-id="team"><span>' + icon("users") + '</span><b>Team access</b><small>Manage staff accounts and permissions</small></button><button type="button" data-act="staff-tab" data-id="rates"><span>' + icon("sliders-horizontal") + '</span><b>Rates & availability</b><small>Review accommodation pricing</small></button><button type="button" data-act="staff-tab" data-id="activity"><span>' + icon("clipboard-list") + '</span><b>Activity log</b><small>Review operational changes</small></button></div>';
  }
  function ownerBoardHtml() {
    var bs = Data.listBookings(), es = Data.listEnquiries(), today = todayISO();
    var valid = bs.filter(function (b) { return b.status === "confirmed" || b.status === "completed"; });
    var confirmedValue = valid.reduce(function (sum, b) { return sum + (Number(b.estimatedTotal) || 0); }, 0);
    var collected = valid.reduce(function (sum, b) { return sum + paidOf(b); }, 0);
    var balance = valid.reduce(function (sum, b) { return sum + balanceOf(b); }, 0);
    var pending = bs.filter(function (b) { return b.status === "pending"; });
    var inhouse = valid.filter(function (b) { return b.status === "confirmed" && b.checkIn <= today && b.checkOut > today; });
    var arrivals = valid.filter(function (b) { return b.status === "confirmed" && b.checkIn === today; });
    var newEnquiries = es.filter(function (x) { return x.status === "new"; }).length;
    var stats = [["Confirmed booking value · est.", kes(confirmedValue), "wallet"], ["Payments recorded", kes(collected), "landmark"], ["Estimated balance", kes(balance), "scale"], ["Active stays today", String(inhouse.length), "bed-double"], ["Awaiting confirmation", String(pending.length), "calendar-clock"], ["New enquiries", String(newEnquiries), "messages-square"]];
    return '<section class="owner-executive-banner"><div><p class="owner-kicker">JUMEIRAH PALMS · EXECUTIVE OFFICE</p><h2>Business at a glance.</h2><p>Property performance, reservation health and operating priorities in one place.</p></div><div class="owner-banner-date"><span>REPORTING DATE</span><b>' + formatDate(today, { day: "numeric", month: "long", year: "numeric" }) + '</b><small>' + (Data.live() ? 'Live database connected' : 'Database connection unavailable') + '</small></div></section>' +
      '<div class="owner-kpi-grid">' + stats.map(function (x) { return '<article class="owner-kpi"><span>' + icon(x[2]) + '</span><p>' + x[0] + '</p><b>' + x[1] + '</b></article>'; }).join("") + '</div>' +
      '<div class="owner-board-grid mt-6"><section class="s-panel owner-panel"><div class="owner-panel-head"><div><p class="eyebrow">REVENUE & COLLECTIONS</p><h3>Financial position</h3></div><button type="button" class="owner-link" data-act="staff-tab" data-id="insights">Full analytics →</button></div><div class="owner-finance-lines"><div><span>Confirmed booking value (estimate)</span><b>' + kes(confirmedValue) + '</b></div><div><span>Payments recorded by the team</span><b>' + kes(collected) + '</b></div><div><span>Estimated remaining balance</span><b>' + kes(balance) + '</b></div></div><p class="owner-footnote">Booking values are website estimates, not audited accounting revenue. Reconcile payments against the resort’s financial records.</p></section>' +
      '<section class="s-panel owner-panel"><div class="owner-panel-head"><div><p class="eyebrow">MANAGEMENT PRIORITIES</p><h3>Reservations needing attention</h3></div><button type="button" class="owner-link" data-act="staff-tab" data-id="reservations">Review queue →</button></div>' + miniList(pending.slice().reverse(), "No pending requests at the moment.") + '</section></div>' +
      '<div class="s-grid-2 mt-6"><section class="s-panel owner-panel"><p class="eyebrow">PROPERTY OPERATIONS</p><h3>Arrivals today</h3>' + miniList(arrivals, "No confirmed arrivals today.") + '</section>' +
      '<section class="s-panel owner-panel"><p class="eyebrow">OWNER CONTROLS</p><h3>Business administration</h3><div class="owner-control-list"><button data-act="staff-tab" data-id="team"><span>' + icon("users") + '</span>People & access <i>→</i></button><button data-act="staff-tab" data-id="rates"><span>' + icon("sliders-horizontal") + '</span>Pricing & inventory <i>→</i></button><button data-act="staff-tab" data-id="activity"><span>' + icon("clipboard-list") + '</span>Audit trail <i>→</i></button></div></section></div>';
  }

  /* ---- calendar ---- */
  function calendarHtml() {
    var st = S.staff, now = new Date();
    if (st.calY == null) { st.calY = now.getFullYear(); st.calM = now.getMonth(); }
    var y = st.calY, m = st.calM, days = new Date(y, m + 1, 0).getDate(), bs = Data.listBookings().filter(function (b) { return b.status !== "cancelled"; });
    var title = new Date(y, m, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    var head = '<div class="cal-row cal-head"><span class="cal-unit"></span>';
    for (var d = 1; d <= days; d++) head += "<span>" + d + "</span>";
    head += "</div>";
    var rows = visibleAcc().map(function (a) {
      var r = '<div class="cal-row"><span class="cal-unit" title="' + esc(a.name) + '">' + esc(a.name) + "</span>";
      for (var d = 1; d <= days; d++) {
        var iso = y + "-" + pad(m + 1) + "-" + pad(d);
        var hit = bs.filter(function (b) { return b.accommodationId === a.id && b.checkIn <= iso && iso < b.checkOut; })[0];
        r += hit ? '<button type="button" class="cal-cell c-' + hit.status + '" data-act="staff-open" data-id="' + esc(hit.reference) + '" title="' + esc(hit.guest.fullName + " · " + hit.reference) + '" aria-label="' + esc(hit.guest.fullName + ", " + STATUS[hit.status]) + '"></button>' : '<span class="cal-cell"></span>';
      }
      return r + "</div>";
    }).join("");
    return '<div class="flex items-center justify-between gap-3 flex-wrap"><div class="flex items-center gap-2">' + btn(icon("chevron-left"), { v: "outline", size: "sm", act: "cal-nav", attrs: ' data-d="-1" aria-label="Previous month"' }) + '<h3 class="serif" style="font-size:1.6rem;min-width:190px;text-align:center">' + title + "</h3>" + btn(icon("chevron-right"), { v: "outline", size: "sm", act: "cal-nav", attrs: ' data-d="1" aria-label="Next month"' }) + "</div>" +
      '<div class="cal-legend"><span class="c-pending"></span>Pending <span class="c-confirmed"></span>Confirmed <span class="c-completed"></span>Completed</div></div>' +
      '<div class="cal-wrap mt-5"><div class="cal" style="--days:' + days + '">' + head + rows + '</div></div><p class="xs muted mt-4">Each coloured cell is a booked night (check-out day is free). Select a cell to open the booking. Unit counts are not tracked, so overlapping bookings of the same unit simply show on top of each other.</p>';
  }

  /* ---- owner insights (charts) ---- */
  function barChart(data) {
    var W = 620, H = 230, pl = 40, pb = 30, max = Math.max.apply(null, data.map(function (d) { return d.value; }).concat([1])), bw = (W - pl) / data.length;
    var out = '<svg viewBox="0 0 ' + W + " " + H + '" class="chart" role="img" aria-label="Monthly confirmed revenue">';
    [0, 0.5, 1].forEach(function (f) { var y = H - pb - (H - pb - 16) * f; out += '<line x1="' + pl + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="rgba(22,22,22,.1)"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#777">' + kesShort(max * f) + "</text>"; });
    data.forEach(function (d, i) {
      var h = (H - pb - 16) * (d.value / max), x = pl + i * bw + bw * 0.18, w = bw * 0.64;
      out += '<rect x="' + x + '" y="' + (H - pb - h) + '" width="' + w + '" height="' + Math.max(h, d.value ? 2 : 0) + '" rx="5" fill="#c5b37e"><title>' + esc(d.label + ": " + kes(d.value)) + "</title></rect>" +
        (d.value ? '<text x="' + (x + w / 2) + '" y="' + (H - pb - h - 6) + '" text-anchor="middle" font-size="10" fill="#161616" font-weight="600">' + kesShort(d.value) + "</text>" : "") +
        '<text x="' + (x + w / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="#555">' + esc(d.label) + "</text>";
    });
    return out + "</svg>";
  }
  function donut(segs) {
    var total = segs.reduce(function (s, x) { return s + x.value; }, 0), R = 52, C = 2 * Math.PI * R, off = 0;
    if (!total) return '<p class="small muted">No bookings in this period.</p>';
    var arcs = segs.filter(function (x) { return x.value; }).map(function (x) {
      var len = C * x.value / total, el = '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="' + x.color + '" stroke-width="22" stroke-dasharray="' + len + " " + (C - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 70 70)"><title>' + esc(x.label + ": " + x.value) + "</title></circle>"; off += len; return el;
    }).join("");
    return '<div class="donut-wrap"><svg viewBox="0 0 140 140" class="donut" role="img" aria-label="Bookings by status">' + arcs + '<text x="70" y="68" text-anchor="middle" font-size="22" font-family="Cormorant Garamond, serif" fill="#161616">' + total + '</text><text x="70" y="84" text-anchor="middle" font-size="9" fill="#777">BOOKINGS</text></svg><ul class="legend">' +
      segs.map(function (x) { return '<li><i style="background:' + x.color + '"></i>' + esc(x.label) + " <b>" + x.value + "</b></li>"; }).join("") + "</ul></div>";
  }
  function hbars(rows, fmtv) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; }).concat([1]));
    return '<ul class="hbars">' + rows.map(function (r) { return "<li><span>" + esc(r.label) + '</span><div class="track"><div style="width:' + (r.value / max * 100) + '%"></div></div><b>' + fmtv(r.value) + "</b></li>"; }).join("") + "</ul>";
  }
  function insightsHtml() {
    var period = S.staff.period || "90", all = Data.listBookings(), now = new Date(), cutoff = "";
    if (period !== "all") { var c = new Date(now.getTime() - Number(period) * 86400000); cutoff = c.toISOString(); }
    var bs = all.filter(function (b) { return !cutoff || (b.createdAt || "") >= cutoff; });
    var valid = bs.filter(function (b) { return b.status === "confirmed" || b.status === "completed"; });
    var revenue = valid.reduce(function (s, b) { return s + (b.estimatedTotal || 0); }, 0), collected = valid.reduce(function (s, b) { return s + paidOf(b); }, 0);
    var outstanding = valid.reduce(function (s, b) { return s + balanceOf(b); }, 0);
    var nights = valid.reduce(function (s, b) { return s + nightsBetween(b.checkIn, b.checkOut); }, 0);
    var rate = bs.length ? Math.round(valid.length / bs.length * 100) : 0;
    var months = []; for (var i = 5; i >= 0; i--) { var d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ key: d.getFullYear() + "-" + pad(d.getMonth() + 1), label: d.toLocaleDateString("en-GB", { month: "short" }), value: 0 }); }
    all.filter(function (b) { return b.status === "confirmed" || b.status === "completed"; }).forEach(function (b) { var k = (b.checkIn || "").slice(0, 7); months.forEach(function (m) { if (m.key === k) m.value += b.estimatedTotal || 0; }); });
    var segs = [["pending", "Pending", "#d9a441"], ["confirmed", "Confirmed", "#3f9b6a"], ["completed", "Completed", "#1e6b7b"], ["cancelled", "Cancelled", "#b8b8b8"]].map(function (x) { return { label: x[1], color: x[2], value: bs.filter(function (b) { return b.status === x[0]; }).length }; });
    var byUnit = visibleAcc().map(function (a) { return { label: a.name, value: valid.filter(function (b) { return b.accommodationId === a.id; }).reduce(function (s, b) { return s + (b.estimatedTotal || 0); }, 0) }; }).sort(function (a, b) { return b.value - a.value; });
    var start = todayISO(), end = addDays(start, 30);
    var booked = visibleAcc().map(function (a) {
      var n = 0; all.forEach(function (b) { if (b.accommodationId === a.id && (b.status === "confirmed" || b.status === "completed")) { eachNight(b.checkIn, b.checkOut).forEach(function (night) { if (night >= start && night < end) n += (b.rooms || 1) ? 1 : 0; }); } });
      return { label: a.name, value: n };
    });
    var kpis = [["Confirmed booking value · est.", kes(revenue)], ["Payments recorded", kes(collected)], ["Estimated balance", kes(outstanding)], ["Avg. booking value", valid.length ? kes(revenue / valid.length) : "—"], ["Avg. stay", valid.length ? (nights / valid.length).toFixed(1) + " nights" : "—"], ["Request → confirmed", rate + "%"]];
    return '<div class="flex items-center justify-between gap-3 flex-wrap"><div><h3 class="serif" style="font-size:1.8rem">Executive performance</h3><p class="xs muted">Booking values are estimates and payments are staff-entered records. These figures are operational indicators, not audited accounts.</p></div><div class="pills sm">' +
      [["30", "30 days"], ["90", "90 days"], ["365", "12 months"], ["all", "All time"]].map(function (p) { return '<button type="button" class="pill" aria-selected="' + (period === p[0]) + '" data-act="period" data-id="' + p[0] + '">' + p[1] + "</button>"; }).join("") + "</div></div>" +
      '<div class="s-stats s-stats-6 mt-5">' + kpis.map(function (k) { return '<div class="s-stat"><p class="eyebrow">' + k[0] + '</p><p class="n" style="font-size:1.55rem;padding-top:8px">' + k[1] + "</p></div>"; }).join("") + "</div>" +
      '<div class="s-grid-2 mt-6"><section class="s-panel"><h3>Booking value by check-in month</h3>' + barChart(months) + "</section><section class=\"s-panel\"><h3>Booking status</h3>" + donut(segs) + "</section></div>" +
      '<div class="s-grid-2 mt-6"><section class="s-panel"><h3>Booking value by accommodation</h3>' + (revenue ? hbars(byUnit, kes) : '<p class="small muted">No confirmed revenue in this period yet.</p>') + "</section><section class=\"s-panel\"><h3>Booked nights, next 30 days</h3>" + hbars(booked, function (v) { return v + " night" + (v === 1 ? "" : "s"); }) + "</section></div>";
  }

  /* ---- approval queue: no team account is active before this explicit review ---- */
  function approvalsHtml() {
    var requests = Data.listTeamRequests().filter(function (r) { return r.status === "pending"; });
    var isOwner = staffRole() === "owner";
    if (!Data.live()) return '<div class="s-empty"><p><b>Access approvals need the live database.</b></p><p class="small muted">Reconnect Firebase to review team applications.</p></div>';
    var rows = requests.length ? requests.map(function (r) {
      var role = r.requestedRole || "staff", canApprove = isOwner || (staffRole() === "admin" && role === "staff");
      var actions = canApprove
        ? '<div class="approval-actions">' + btn('Approve ' + (isOwner ? (ROLE_LABEL[role] || 'role') : 'staff'), { size: 'sm', act: 'approve-team', attrs: ' data-id="' + esc(r.uid) + '"' }) + btn('Reject', { v: 'outline', size: 'sm', act: 'reject-team', attrs: ' data-id="' + esc(r.uid) + '"' }) + '</div>'
        : '<span class="auth-owner-only">Owner approval required</span>';
      return '<article class="approval-row"><div class="approval-person"><span class="team-avatar">' + esc((r.name || r.email || '?').trim().charAt(0).toUpperCase()) + '</span><div><b>' + esc(r.name || 'Name not supplied') + '</b><small>' + esc(r.email || '') + '</small><small>Applied ' + fmtStamp(r.createdAt) + '</small></div></div><div class="approval-role"><span>Requested access</span><b>' + esc(ROLE_LABEL[role] || role) + '</b></div>' + actions + '</article>';
    }).join('') : '<div class="s-empty"><p><b>No applications waiting.</b></p><p class="small muted">New team access requests will appear here for review.</p></div>';
    return '<section class="approval-page"><header class="team-page-head"><div><p class="eyebrow">PEOPLE & ACCESS · REVIEW QUEUE</p><h3 class="serif">Team access requests</h3><p class="small muted">Verify each applicant before activating their resort account. Approval creates their role profile and unlocks the relevant workspace.</p></div><span class="team-count">' + requests.length + ' pending</span></header><div class="approval-list">' + rows + '</div><p class="auth-privacy">Admins may approve Staff / worker applications. Only the owner may approve Administrator or Owner access.</p></section>';
  }

  /* ---- team / rates / activity ---- */
  function teamHtml() {
    var users = Data.listUsers(), role = staffRole(), isOwner = role === "owner", canManage = role === "admin" || isOwner, nu = S.staff.nu, cloud = Data.live();
    var roles = isOwner ? [["staff", "Staff / worker"], ["admin", "Administrator"], ["owner", "Owner"]] : [["staff", "Staff / worker"]];
    if (!canManage) return '<div class="s-empty">' + icon("lock") + '<p><b>Team management is restricted.</b></p><p class="small muted">Only administrators and owners can add or manage accounts.</p></div>';
    if (!cloud) return '<div class="s-empty">' + icon("users") + '<p><b>Team management needs the live database.</b></p><p class="small muted">Connect to Firebase and deploy the account-management Cloud Function to create accounts securely.</p></div>';
    var activeCount = users.filter(function (u) { return u.active !== false; }).length;
    var staffCount = users.filter(function (u) { return u.role === "staff"; }).length;
    var adminCount = users.filter(function (u) { return u.role === "admin"; }).length;
    var ownerCount = users.filter(function (u) { return u.role === "owner"; }).length;
    var userRows = users.length ? users.map(function (u) {
      var me = S.auth.user && S.auth.user.uid === u.uid;
      var canEdit = !me && (isOwner || u.role === "staff");
      var accountStatus = u.active === false ? '<span class="team-state is-off">Disabled</span>' : '<span class="team-state is-on">Active</span>';
      var roleControl = isOwner && canEdit
        ? '<select class="s-sel" data-act-change="user-role" data-uid="' + esc(u.uid) + '" aria-label="Change role for ' + esc(u.name || u.email) + '">' + roles.map(function (r) { return '<option value="' + r[0] + '"' + (u.role === r[0] ? " selected" : "") + ">" + r[1] + "</option>"; }).join("") + "</select>"
        : '<span class="team-role">' + esc(ROLE_LABEL[u.role] || u.role) + "</span>";
      return '<li class="team-user-row"><div class="team-user-id"><span class="team-avatar">' + esc((u.name || u.email || "?").trim().charAt(0).toUpperCase()) + '</span><span><b>' + esc(u.name || u.email) + (me ? ' <em class="team-you">You</em>' : "") + '</b><small>' + esc(u.email || "") + '</small></span></div><div class="team-user-actions">' + roleControl + accountStatus + (canEdit ? btn(u.active === false ? "Enable access" : "Disable", { v: u.active === false ? "gold" : "outline", size: "sm", act: "user-toggle", attrs: ' data-uid="' + esc(u.uid) + '" data-active="' + (u.active === false ? "1" : "0") + '"' }) : "") + '</div></li>';
    }).join("") : '<li class="team-no-users">No team accounts have been created yet.</li>';
    var formDescription = isOwner
      ? "Create staff, administrator and owner accounts. Higher-privilege roles are available only to the owner."
      : "Create staff and worker accounts for day-to-day resort operations. Administrator and owner access cannot be assigned from an admin account.";
    return '<div class="team-page">' +
      '<header class="team-page-head"><div><p class="eyebrow">PEOPLE & ACCESS</p><h3 class="serif">Team management</h3><p class="small muted">Create accounts, assign permissions and control access without opening the Firebase console.</p></div><span class="team-access-pill">' + esc(ROLE_LABEL[role] || role) + ' access</span></header>' +
      '<div class="team-overview"><div><span>Total accounts</span><b>' + users.length + '</b></div><div><span>Active</span><b>' + activeCount + '</b></div><div><span>Staff / workers</span><b>' + staffCount + '</b></div>' + (isOwner ? '<div><span>Admins</span><b>' + adminCount + '</b></div><div><span>Owners</span><b>' + ownerCount + '</b></div>' : "") + '</div>' +
      '<div class="team-management-grid"><section class="team-create"><p class="eyebrow">01 / NEW ACCOUNT</p><h4>Add a team member</h4><p class="small muted">' + esc(formDescription) + '</p>' +
      '<form data-form="staff-user" novalidate class="team-form">' +
      field({ label: "Full name", req: true, path: "staff.nu.name", err: nu.e.name, ac: "name" }) +
      field({ label: "Work email address", req: true, type: "email", path: "staff.nu.email", err: nu.e.email, ac: "email" }) +
      field({ label: "Access role", tag: "select", path: "staff.nu.role", opts: roles }) +
      field({ label: "Temporary password", req: true, type: "password", path: "staff.nu.password", err: nu.e.password, ac: "new-password", hint: "Use at least 8 characters. Share it securely; the team member can use Forgot password to set a new one." }) +
      (nu.err ? '<p class="err-text" role="alert">' + esc(nu.err) + '</p>' : '') +
      '<div class="team-submit-row">' + btn(S.auth.busy ? "Creating account…" : "Create account", { type: "submit", disabled: S.auth.busy }) + '<span class="xs muted">Account creation is verified by Firebase on the server.</span></div></form>' +
      '<p class="team-permission-note"><b>Permission rule:</b> Admins can add and manage staff / workers. Owners can also create administrators and other owners.</p>' +
      '</section><section class="team-directory"><div class="team-directory-head"><div><p class="eyebrow">02 / ACCOUNT DIRECTORY</p><h4>People with access</h4></div><span class="team-count">' + users.length + ' total</span></div><ul class="team-users">' + userRows + '</ul></section></div></div>';
  }
  function clientChatContacts() {
    var enquiries = Data.listEnquiries().map(function (x) {
      return { key: "enquiry:" + x.id, source: "Enquiry", name: x.name || "Website guest", email: x.email || "", phone: x.phone || "", message: x.message || "No message was included.", status: x.status || "new", at: x.createdAt || "", reference: x.id, type: x.type || "general" };
    });
    var bookings = Data.listBookings().map(function (b) {
      var g = b.guest || {}, a = findAcc(b.accommodationId);
      var detail = "Reservation " + b.reference + " for " + (a ? a.name : (b.accommodationId || "accommodation")) + ", " + formatDate(b.checkIn) + " to " + formatDate(b.checkOut) + ".";
      if (g.specialRequests) detail += " Guest note: " + g.specialRequests;
      return { key: "booking:" + b.reference, source: "Reservation", name: g.fullName || "Booking guest", email: g.email || "", phone: g.whatsapp || g.phone || "", message: detail, status: b.status || "pending", at: b.createdAt || "", reference: b.reference, type: "booking" };
    });
    return enquiries.concat(bookings).sort(function (a, b) { return new Date(b.at || 0) - new Date(a.at || 0); });
  }
  function clientChatHtml() {
    var contacts = clientChatContacts(), selected = contacts.filter(function (c) { return c.key === S.staff.chatSelected; })[0];
    if (!selected && contacts.length) { selected = contacts[0]; S.staff.chatSelected = selected.key; }
    if (!contacts.length) return '<section class="s-chat-empty"><div class="s-chat-empty-mark">' + icon("messages-square") + '</div><p class="eyebrow">GUEST COMMUNICATIONS</p><h3 class="serif">Client chat</h3><p class="small muted">New website enquiries and reservations will appear here when Firebase is connected. Select a guest to prepare a WhatsApp reply.</p><button type="button" class="s-chat-refresh" data-act="staff-tab" data-id="chat">Refresh inbox ' + icon("refresh-cw") + '</button></section>';
    var inbox = '<div class="s-chat-inbox-head"><p class="eyebrow">INBOX</p><b>' + contacts.length + ' conversations</b></div>' + contacts.map(function (c) {
      var active = selected && selected.key === c.key;
      var initials = (c.name || "G").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
      return '<button type="button" class="s-chat-contact' + (active ? ' is-active' : '') + '" data-act="chat-select" data-id="' + esc(c.key) + '"><span class="s-chat-avatar">' + esc(initials) + '</span><span class="s-chat-contact-copy"><b>' + esc(c.name) + '</b><small>' + esc(c.source) + ' · ' + esc(c.message.slice(0, 66)) + (c.message.length > 66 ? '…' : '') + '</small></span><span class="s-chat-contact-time">' + esc(fmtStamp(c.at)) + '</span></button>';
    }).join("");
    var defaultReply = "Hello " + selected.name + ", this is Jumeirah Palms & Resort. Thank you for contacting us. How can we assist you further?";
    var phone = selected.phone || "";
    var message = S.staff.chatMessage || defaultReply;
    var action = phone
      ? '<a id="jp-chat-send" class="s-chat-send" data-phone="' + esc(phone) + '" data-default="' + esc(defaultReply) + '" href="' + esc(waTo(phone, message)) + '" target="_blank" rel="noopener noreferrer">' + icon("send") + ' Continue in WhatsApp</a>'
      : '<span class="s-chat-no-phone">No phone or WhatsApp number was supplied for this guest.</span>';
    return '<section class="s-chat-page"><header class="s-chat-page-head"><div><p class="eyebrow">GUEST COMMUNICATIONS</p><h3 class="serif">Client chat</h3><p class="small muted">Choose a reservation or enquiry, then continue the conversation with the guest through WhatsApp.</p></div><span class="s-chat-count">' + contacts.length + ' contacts</span></header>' +
      '<div class="s-chat-layout"><aside class="s-chat-inbox" aria-label="Guest conversations">' + inbox + '</aside>' +
      '<section class="s-chat-thread" aria-label="Selected guest conversation"><header class="s-chat-thread-head"><span class="s-chat-avatar large">' + esc((selected.name || "G").trim().charAt(0).toUpperCase()) + '</span><div><b>' + esc(selected.name) + '</b><small>' + esc(selected.source) + ' · ' + esc(selected.email || selected.phone || "Contact details not supplied") + '</small></div><span class="s-chat-status">' + esc(selected.status) + '</span></header>' +
      '<div class="s-chat-history"><span class="s-chat-date">' + esc(fmtStamp(selected.at) || "Website message") + '</span><div class="s-chat-bubble"><small>' + esc(selected.source === "Reservation" ? "RESERVATION DETAILS" : "GUEST MESSAGE") + '</small><p>' + esc(selected.message) + '</p></div><p class="s-chat-hint">This inbox shows website enquiries and reservations. Replies are opened in WhatsApp; the WhatsApp conversation history is not stored in this dashboard.</p></div>' +
      '<div class="s-chat-composer"><label for="jp-chat-message">Prepare a reply</label><textarea id="jp-chat-message" rows="3" data-bind="staff.chatMessage" placeholder="Write a message to the guest…">' + esc(S.staff.chatMessage) + '</textarea><div class="s-chat-composer-foot"><span>' + esc(phone ? phone : "Guest contact missing") + '</span>' + action + '</div></div></section></div></section>';
  }

  function ratesHtml() {
    var rows = visibleAcc().map(function (a) {
      return "<tr><th scope=\"row\">" + esc(a.name) + "</th>" + ["low", "mid", "easter", "festive"].map(function (s) { return '<td><input type="number" min="0" step="100" inputmode="numeric" data-rate="' + a.id + ":" + s + '" value="' + a.rates[s] + '" aria-label="' + esc(a.name + " " + SEASON_LABELS[s]) + '"></td>'; }).join("") + "</tr>";
    }).join("");
    return '<h3 class="serif" style="font-size:1.8rem">Nightly rates (KES)</h3><p class="small muted mt-2">Changes apply to the guest website for everyone as soon as you save' + ".</p>" +
      '<div class="rate-edit mt-5"><table><thead><tr><th>Accommodation</th><th>Low</th><th>Mid</th><th>Easter</th><th>Festive</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<h3 class="serif mt-10" style="font-size:1.5rem">Add-on prices (KES)</h3><div class="rate-edit mt-4"><table><thead><tr><th>Add-on</th><th>Price</th><th>Charged</th></tr></thead><tbody>' +
      Object.keys(ADD_ONS).map(function (k) { var o = ADD_ONS[k]; return '<tr><th scope="row">' + esc(o.label) + '</th><td><input type="number" min="0" step="100" inputmode="numeric" data-addon="' + k + '" value="' + o.price + '" aria-label="' + esc(o.label) + ' price"></td><td class="xs muted">' + (o.perNight ? "Per room, per night" : "Per booking") + '</td></tr>'; }).join("") +
      '</tbody></table></div>' +
      '<div class="flex flex-wrap gap-3 mt-5">' + btn("Save prices", { act: "rates-save" }) + btn("Reset to defaults", { v: "outline", act: "rates-reset" }) + "</div>";
  }
  function activityHtml() {
    var list = Data.listActivity();
    if (!list.length) return '<div class="s-empty">' + icon("activity") + "<p><b>No activity yet.</b></p><p class=\"small muted\">Confirmations, payments and notes are logged here.</p></div>";
    return '<ul class="s-log">' + list.slice(0, 120).map(function (a) { return "<li><span class=\"xs muted\">" + fmtStamp(a.at) + "</span><span><b>" + esc(a.by) + "</b> <span class=\"s-badge s-role\">" + esc(ROLE_LABEL[a.role] || a.role) + "</span> " + esc(a.action) + (a.ref ? " <b>" + esc(a.ref) + "</b>" : "") + (a.detail ? " · " + esc(a.detail) : "") + "</span></li>"; }).join("") + "</ul>";
  }

  /* ---- role-specific portal shells ---- */
  function portalIntro(role, tab) {
    var copy = {
      staff: {
        dashboard: ["TODAY AT THE RESORT", "Your operations desk", "Reservations, arrivals and guest requests that need the team’s attention."],
        reservations: ["FRONT DESK", "Reservations", "Review requests, confirm availability and keep each guest journey moving."],
        calendar: ["ROOM COORDINATION", "Occupancy calendar", "See confirmed stays across the resort’s accommodation units."],
        enquiries: ["GUEST SERVICES", "Guest enquiries", "Respond to customer questions and keep the inbox clear."],
        chat: ["GUEST COMMUNICATION", "Client conversations", "Prepare replies and continue guest conversations through WhatsApp."]
      },
      admin: {
        dashboard: ["MANAGEMENT CONSOLE", "Operations overview", "Supervise the daily running of the resort, team activity and reservation flow."],
        reservations: ["RESERVATION CONTROL", "All reservations", "Review guest requests, confirmation status, payment records and booking details."],
        calendar: ["INVENTORY CONTROL", "Occupancy calendar", "Monitor booked dates across the accommodation catalogue."],
        enquiries: ["GUEST RELATIONS", "Enquiry management", "Monitor guest requests and service responses."],
        chat: ["GUEST COMMUNICATION", "Client conversations", "Coordinate customer replies and follow-ups."],
        team: ["PEOPLE & ACCESS", "Team management", "Manage staff accounts and day-to-day access."],
        approvals: ["PEOPLE & ACCESS", "Access approvals", "Review new team applications before granting access."],
        rates: ["COMMERCIAL SETTINGS", "Rates & pricing", "Maintain the public accommodation rates, seasonal pricing and add-on prices."],
        photos: ["WEBSITE CONTENT", "Photos & gallery", "Replace the photos guests see across the website and manage the client gallery."],
        activity: ["OPERATIONAL OVERSIGHT", "Activity log", "Review recent changes made by the resort team."]
      },
      owner: {
        dashboard: ["OWNER’S OFFICE", "Executive business board", "A consolidated view of commercial performance, guest activity and management priorities."],
        reservations: ["REVENUE OPERATIONS", "Reservation portfolio", "Review all guest requests, booking values, recorded payments and balances."],
        calendar: ["ASSET PERFORMANCE", "Occupancy calendar", "Review confirmed demand and booked nights across the property."],
        enquiries: ["GUEST EXPERIENCE", "Guest relations", "Monitor demand signals and customer communication."],
        chat: ["GUEST COMMUNICATION", "Client conversations", "Review and coordinate customer conversations."],
        insights: ["BUSINESS INTELLIGENCE", "Executive analytics", "Performance indicators built from reservation estimates and payment records."],
        team: ["ORGANISATION", "People & access", "Control team structure, account status and privileged roles."],
        approvals: ["GOVERNANCE", "Access approvals", "Review and authorise new account requests across the organisation."],
        rates: ["COMMERCIAL STRATEGY", "Pricing & inventory", "Control seasonal pricing, add-on prices and accommodation settings."],
        photos: ["BRAND & CONTENT", "Photos & gallery", "Control every photo on the guest website and the client gallery."],
        activity: ["GOVERNANCE", "Audit trail", "Review the record of management and operational changes."]
      }
    };
    var entry = (copy[role] && copy[role][tab]) || copy[role].dashboard;
    var date = new Date().toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return '<section class="portal-intro"><div><p class="portal-intro-kicker">' + entry[0] + '</p><h1>' + entry[1] + '</h1><p>' + entry[2] + '</p></div><div class="portal-date"><span>' + (role === "owner" ? "BUSINESS DATE" : "TODAY") + '</span><b>' + date + '</b></div></section>';
  }
  function portalNavLabel(tab, role) {
    var labels = {
      owner: { insights: "Executive analytics", team: "People & access", approvals: "Access approvals", rates: "Pricing strategy", activity: "Audit trail" },
      admin: { team: "Team & permissions", approvals: "Access approvals", rates: "Rates & availability", activity: "Activity log" },
      staff: { dashboard: "My shift", reservations: "Reservations", calendar: "Room calendar", enquiries: "Guest enquiries", chat: "Client chat" }
    };
    var original = STAFF_TABS.filter(function (x) { return x[0] === tab; })[0];
    return labels[role] && labels[role][tab] || (original ? original[1] : tab);
  }
  function pStaff() {
    var mode = staffMode();
    if (mode === "wait") return connecting();
    if (mode === "unavailable") return staffUnavailable();
    if (S.auth.status === "loading") return connecting();
    if (!S.auth.user) return staffLogin();
    if (S.auth.status === "pending") return pendingTeamApproval();
    if (S.auth.status === "noaccess") return noAccess();

    var st = S.staff, role = staffRole(), rank = staffRank(), bs = Data.listBookings(), es = Data.listEnquiries();
    if (!ROLE_RANK[role]) return noAccess();
    seen.sig = JSON.stringify([bs, es]); seen.b = bs.length; seen.e = es.length;
    var tabs = STAFF_TABS.filter(function (t) { return rank >= t[3]; });
    if (!tabs.some(function (t) { return t[0] === st.tab; })) st.tab = "dashboard";
    var pending = bs.filter(function (b) { return b.status === "pending"; }).length;
    var newEnq = es.filter(function (x) { return x.status === "new"; }).length;
    var counts = { reservations: pending, enquiries: newEnq, approvals: Data.listTeamRequests().filter(function (r) { return r.status === "pending"; }).length };
    var body = "";
    if (st.tab === "dashboard") body = role === "owner" ? ownerBoardHtml() : (role === "admin" ? managementDashboardHtml() : operationsDashboardHtml());
    else if (st.tab === "reservations") body = listTools([["all", "All"], ["pending", "Pending"], ["confirmed", "Confirmed"], ["completed", "Completed"], ["cancelled", "Cancelled"]]);
    else if (st.tab === "enquiries") body = listTools([["all", "All"], ["new", "New"], ["replied", "Replied"], ["closed", "Closed"]]);
    else if (st.tab === "chat") body = clientChatHtml();
    else if (st.tab === "calendar") body = calendarHtml();
    else if (st.tab === "insights" && role === "owner") body = insightsHtml();
    else if (st.tab === "team" && rank >= 2) body = teamHtml();
    else if (st.tab === "approvals" && rank >= 2) body = approvalsHtml();
    else if (st.tab === "rates" && rank >= 2) body = ratesHtml();
    else if (st.tab === "photos" && rank >= 2) body = photosHtml();
    else if (st.tab === "activity" && rank >= 2) body = activityHtml();
    else body = role === "owner" ? ownerBoardHtml() : (role === "admin" ? managementDashboardHtml() : operationsDashboardHtml());

    document.title = (pending + newEnq ? "(" + (pending + newEnq) + ") " : "") + (role === "owner" ? "Owner Board" : role === "admin" ? "Management Console" : "Operations Desk") + " | " + SITE.name;
    var notif = "Notification" in window && Notification.permission === "default";
    var portalLabel = role === "owner" ? "Executive board" : role === "admin" ? "Management console" : "Operations desk";
    var portalClass = role === "owner" ? "staff-portal--executive" : role === "admin" ? "staff-portal--management" : "staff-portal--operations";
    var nav = '<button type="button" class="portal-nav-toggle" data-act="portal-nav-toggle" aria-label="' + (st.navExpanded ? 'Collapse navigation' : 'Expand navigation') + '" title="' + (st.navExpanded ? 'Collapse navigation' : 'Expand navigation') + '" aria-expanded="' + !!st.navExpanded + '">' + icon(st.navExpanded ? "chevron-left" : "chevron-right") + '</button>' +
      tabs.map(function (t) {
        var label = portalNavLabel(t[0], role);
        return '<button type="button" data-act="staff-tab" data-id="' + t[0] + '" aria-label="' + esc(label) + '" title="' + esc(label) + '"' + (st.tab === t[0] ? ' aria-current="page"' : "") + '>' + icon(t[2]) + '<span class="portal-nav-label">' + esc(label) + '</span>' + (counts[t[0]] ? '<em aria-label="' + counts[t[0]] + ' pending">' + counts[t[0]] + '</em>' : '') + '</button>';
      }).join("") + (rank >= 2 ? '<hr><button type="button" data-act="staff-export" aria-label="Export bookings" title="Export bookings">' + icon("receipt") + '<span class="portal-nav-label">Export bookings</span></button>' : '');
    return '<div class="staff staff-portal ' + portalClass + (st.navExpanded ? ' portal-nav-expanded' : '') + '"><header class="s-top on-dark"><div class="s-top-in">' + logo("light") + '<span class="s-tag">' + portalLabel + '</span><span class="s-live" title="Firebase live database connection"><i></i>' + (Data.live() ? "Live" : "Connecting") + '</span><span class="portal-top-spacer"></span>' +
      '<span class="s-who"><b>' + esc(staffName()) + '</b><span class="s-badge s-role s-role-' + esc(role) + '">' + esc(ROLE_LABEL[role] || "") + '</span></span>' +
      (notif ? btn(icon("bell"), { v: "outline-light", size: "sm", act: "staff-notify", attrs: ' aria-label="Alerts" title="Alerts"' }) : "") +
      btn(icon("external"), { v: "outline-light", size: "sm", href: "#/", attrs: ' aria-label="Guest site" title="Guest site"' }) + btn(icon("log-out"), { v: "gold", size: "sm", act: "staff-logout", attrs: ' aria-label="Sign out" title="Sign out"' }) + '</div></header>' +
      '<div class="s-shell"><nav class="s-side" aria-label="' + portalLabel + ' navigation">' + nav + '</nav><main class="s-main" id="staff-main">' + portalIntro(role, st.tab) + '<div class="portal-content">' + body + '</div></main></div></div>';
  }

  /* ---- booking modal, payments, receipts ---- */
  function receiptNo(b) { return "RC-" + String(b.reference).replace(/^(DEMO|JPR)-/, "") + "-" + Math.max(1, (b.payments || []).length); }
  function receiptHtml(b) {
    var a = findAcc(b.accommodationId), g = b.guest, n = nightsBetween(b.checkIn, b.checkOut), pr = bookingLines(b), paid = paidOf(b), bal = balanceOf(b);
    var last = (b.payments || []).slice(-1)[0];
    return '<div class="rcpt"><div class="rcpt-head"><div>' + logo("dark") + '<p class="xs mt-3" style="line-height:1.6">' + esc(SITE.address) + "<br>" + SITE.phone + " · " + SITE.email + '</p></div><div class="rcpt-title"><p class="eyebrow">Payment receipt</p><p class="serif" style="font-size:1.6rem">' + receiptNo(b) + '</p><p class="xs muted">' + (last ? formatDate(last.at.slice(0, 10)) : formatDate(todayISO())) + "</p></div></div>" +
      '<div class="rcpt-grid"><div><p class="eyebrow">Guest</p><p><b>' + esc(g.fullName) + "</b></p><p class=\"xs\">" + esc(g.email) + "<br>" + esc(g.phone) + "</p></div><div><p class=\"eyebrow\">Reservation</p><p><b>" + esc(b.reference) + "</b></p><p class=\"xs\">" + esc(a ? a.name : "") + "<br>" + formatDate(b.checkIn) + " → " + formatDate(b.checkOut) + " (" + n + " night" + (n > 1 ? "s" : "") + ")<br>" + b.adults + " adult" + (b.adults > 1 ? "s" : "") + ", " + b.children + " child" + (b.children === 1 ? "" : "ren") + " · " + b.rooms + " room" + (b.rooms > 1 ? "s" : "") + "</p></div></div>" +
      '<table class="rcpt-table"><thead><tr><th>Charges</th><th class="r">Amount</th></tr></thead><tbody>' + pr.lines.map(function (l) { return "<tr><td>" + esc(l.label) + '</td><td class="r">' + (l.amount < 0 ? "−" : "") + kes(Math.abs(l.amount)) + "</td></tr>"; }).join("") + '<tr class="tot"><td>Total</td><td class="r">' + kes(b.estimatedTotal) + "</td></tr></tbody></table>" +
      '<table class="rcpt-table"><thead><tr><th>Payments received</th><th class="r">Amount</th></tr></thead><tbody>' + ((b.payments || []).length ? (b.payments || []).map(function (p) { return "<tr><td>" + formatDate(p.at.slice(0, 10)) + " · " + esc(p.method) + (p.ref ? " · " + esc(p.ref) : "") + '</td><td class="r">' + kes(p.amount) + "</td></tr>"; }).join("") : '<tr><td class="muted">No payments recorded</td><td class="r">—</td></tr>') +
      '<tr class="tot"><td>Total paid</td><td class="r">' + kes(paid) + '</td></tr><tr class="tot due"><td>Balance due</td><td class="r">' + kes(bal) + "</td></tr></tbody></table>" +
      '<p class="xs muted" style="margin-top:18px;line-height:1.6">Reservation status: <b>' + esc(STATUS[b.status] || b.status) + "</b>. This receipt acknowledges payments recorded by Jumeirah Palms &amp; Resort staff. Amounts are in Kenya shillings. Thank you for choosing us.</p></div>";
  }
  function receiptWhatsapp(b) {
    var a = findAcc(b.accommodationId), n = nightsBetween(b.checkIn, b.checkOut);
    var l = ["*Jumeirah Palms & Resort — Payment Receipt*", "Receipt: " + receiptNo(b), "Guest: " + b.guest.fullName, "Booking: " + b.reference + (a ? " · " + a.name : ""), "Stay: " + formatDate(b.checkIn) + " to " + formatDate(b.checkOut) + " (" + n + " night" + (n > 1 ? "s" : "") + ")", "",
      "Total: " + kes(b.estimatedTotal)];
    (b.payments || []).forEach(function (p) { l.push("• " + formatDate(p.at.slice(0, 10)) + " — " + kes(p.amount) + " (" + p.method + (p.ref ? ", ref " + p.ref : "") + ")"); });
    l.push("Paid: " + kes(paidOf(b)), "Balance due: " + kes(balanceOf(b)), "", "Thank you for choosing Jumeirah Palms & Resort. Questions? " + SITE.phone);
    return l.join("\n");
  }
  function confirmationWhatsapp(b) {
    var a = findAcc(b.accommodationId), n = nightsBetween(b.checkIn, b.checkOut);
    var lines = ["Hello " + b.guest.fullName + ", this is Jumeirah Palms & Resort.", "Your reservation " + b.reference + " is *" + (STATUS[b.status] || b.status).toUpperCase() + "*.", (a ? a.name : "") + ", " + formatDate(b.checkIn) + " to " + formatDate(b.checkOut) + " (" + n + " night" + (n > 1 ? "s" : "") + ")."];
    if (staffRank() >= 2) lines.push("Total: " + kes(b.estimatedTotal) + (paidOf(b) ? " · Paid: " + kes(paidOf(b)) + " · Balance: " + kes(balanceOf(b)) : ""));
    else lines.push("Our reservations team will share the payment instructions and any final details with you separately.");
    lines.push("Check-in from 12:00 PM. We look forward to hosting you!");
    return lines.join("\n");
  }
  function printReceipt(ref) {
    var b = Data.listBookings().filter(function (x) { return x.reference === ref; })[0]; if (!b) return;
    var old = $("#receipt-print"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "receipt-print"; d.innerHTML = receiptHtml(b); document.body.appendChild(d);
    document.body.classList.add("printing-receipt");
    var done = function () { document.body.classList.remove("printing-receipt"); var x = $("#receipt-print"); if (x) x.remove(); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); setTimeout(function () { try { window.print(); } catch (e) { done(); } }, 60);
  }

  function staffBookingModal(m) {
    var b = Data.listBookings().filter(function (x) { return x.reference === m.ref; })[0];
    if (!b) return modalShell("Request not found", "", "<p>This request no longer exists.</p>");
    var a = findAcc(b.accommodationId), g = b.guest, n = nightsBetween(b.checkIn, b.checkOut), paid = paidOf(b), bal = balanceOf(b);
    var addons = Object.keys(b.addOns || {}).filter(function (k) { return b.addOns[k]; }).map(function (k) { return ADD_ONS[k] ? ADD_ONS[k].label : k; });
    var rows = [["Accommodation", a ? a.name : b.accommodationId], ["Stay", formatDate(b.checkIn) + " to " + formatDate(b.checkOut) + " (" + n + " night" + (n > 1 ? "s" : "") + ")"],
      ["Guests", b.adults + " adult" + (b.adults > 1 ? "s" : "") + ", " + b.children + " child" + (b.children === 1 ? "" : "ren") + " · " + b.rooms + " room" + (b.rooms > 1 ? "s" : "")],
      ["Guest", g.fullName], ["Email", g.email], ["Phone", g.phone], ["WhatsApp", g.whatsapp || "Same as phone"], ["Country", g.country], ["Add-ons", addons.length ? addons.join(", ") : "None"], ["Received", fmtStamp(b.createdAt)]];
    var next = { pending: [["confirmed", "Confirm", "gold"], ["cancelled", "Cancel", "outline"]], confirmed: [["completed", "Mark completed", "gold"], ["cancelled", "Cancel", "outline"]], completed: [["pending", "Reopen", "outline"]], cancelled: [["pending", "Reopen", "outline"]] }[b.status] || [];
    var pay = m.pay || (m.pay = { amount: "", method: "M-Pesa", ref: "" });
    var contactPhone = g.whatsapp || g.phone;
    return modalShell("Request " + b.reference, "", '<div class="flex items-center gap-3 flex-wrap">' + badge(b.status, STATUS[b.status]) + (staffRank() >= 2 ? '<span class="xs muted">Estimate (not a confirmed price): <b>' + kes(b.estimatedTotal) + "</b></span>" : '<span class="xs muted">Guest reservation · operational review</span>') + "</div>" +
      '<dl class="kv mt-5">' + rows.map(function (r) { return '<div><dt class="eyebrow">' + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>" +
      (g.specialRequests ? '<p class="small mt-4" style="border:1px solid rgba(22,22,22,.1);border-radius:16px;padding:14px"><span class="eyebrow" style="display:block">Special requests</span>' + esc(g.specialRequests) + "</p>" : "") +
      '<div class="flex flex-wrap gap-2 mt-6">' + next.map(function (x) { return btn(x[1], { v: x[2], act: "staff-status", attrs: ' data-id="' + esc(b.reference) + '" data-v="' + x[0] + '"' }); }).join("") +
      btn("WhatsApp guest", { v: "teal", href: waTo(contactPhone, confirmationWhatsapp(b)), ext: true }) + btn("Email guest", { v: "outline", href: "mailto:" + g.email + "?subject=" + encodeURIComponent("Your reservation " + b.reference + " – Jumeirah Palms & Resort") }) + "</div>" +
      (staffRank() >= 2 ? '<section class="s-pay mt-8"><h3 class="serif" style="font-size:1.5rem">Payments &amp; receipt</h3><div class="s-pay-sum"><div><span class="eyebrow">Total</span><b>' + kes(b.estimatedTotal) + "</b></div><div><span class=\"eyebrow\">Paid</span><b>" + kes(paid) + "</b></div><div><span class=\"eyebrow\">Balance</span><b" + (bal ? ' style="color:var(--red)"' : "") + ">" + kes(bal) + "</b></div></div>" +
      ((b.payments || []).length ? '<ul class="s-paylist">' + b.payments.map(function (p) { return "<li><span>" + fmtStamp(p.at) + " · " + esc(p.method) + (p.ref ? " · " + esc(p.ref) : "") + ' <small class="muted">by ' + esc(p.by || "staff") + "</small></span><b>" + kes(p.amount) + "</b></li>"; }).join("") + "</ul>" : '<p class="xs muted mt-3">No payments recorded yet.</p>') +
      '<div class="s-payform"><div class="field"><label for="pay-a">Amount (KES)</label><input id="pay-a" type="number" min="1" step="1" inputmode="numeric" data-bind="modal.pay.amount" value="' + esc(pay.amount) + '" placeholder="e.g. 10000"></div>' +
      field({ label: "Method", tag: "select", path: "modal.pay.method", opts: PAY_METHODS.map(function (x) { return [x, x]; }) }) + field({ label: "Reference (optional)", path: "modal.pay.ref", ph: "M-Pesa code, receipt no…" }) + btn("Record payment", { act: "staff-pay", attrs: ' data-id="' + esc(b.reference) + '"' }) + "</div>" +
      '<p class="xs muted mt-2">Recording a payment only logs money you have already received. No card or M-Pesa charge is made here.</p>' +
      '<div class="flex flex-wrap gap-2 mt-4">' + btn(icon("printer") + " Print receipt", { v: "dark", size: "sm", act: "staff-print", attrs: ' data-id="' + esc(b.reference) + '"' + ((b.payments || []).length ? "" : " disabled") }) +
      btn(icon("message-circle") + " Send receipt on WhatsApp", { v: "teal", size: "sm", href: (b.payments || []).length ? waTo(contactPhone, receiptWhatsapp(b)) : "#", ext: true, attrs: (b.payments || []).length ? "" : ' aria-disabled="true" tabindex="-1" style="opacity:.5;pointer-events:none"' }) +
      btn("Email receipt", { v: "outline", size: "sm", href: "mailto:" + g.email + "?subject=" + encodeURIComponent("Receipt " + receiptNo(b) + " – Jumeirah Palms & Resort") + "&body=" + encodeURIComponent(receiptWhatsapp(b).replace(/\*/g, "")) }) + "</div></section>" : '') +
      '<div class="mt-6">' + field({ label: "Internal staff note", tag: "textarea", path: "modal.notes", ph: "Visible to staff only…" }) + '<div class="mt-2">' + btn("Save note", { v: "outline", size: "sm", act: "staff-save-note" }) + "</div></div>", true);
  }

  function csvCell(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function exportCsv() {
    var head = ["Reference", "Status", "Received", "Guest", "Email", "Phone", "Country", "Accommodation", "Check-in", "Check-out", "Nights", "Adults", "Children", "Rooms", "Estimated total (KES)", "Paid (KES)", "Balance (KES)", "Notes"];
    var rows = Data.listBookings().map(function (b) {
      var a = findAcc(b.accommodationId);
      return [b.reference, b.status, b.createdAt, b.guest.fullName, b.guest.email, b.guest.phone, b.guest.country, a ? a.name : b.accommodationId, b.checkIn, b.checkOut, nightsBetween(b.checkIn, b.checkOut), b.adults, b.children, b.rooms, b.estimatedTotal, paidOf(b), balanceOf(b), b.notes || ""];
    });
    var csv = [head].concat(rows).map(function (r) { return r.map(csvCell).join(","); }).join("\n");
    var url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    var a = document.createElement("a"); a.href = url; a.download = "reservations-" + todayISO() + ".csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---- actions ---- */
  function friendlyAuthError(e) {
    var c = e && e.code || "";
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return "Incorrect email or password.";
    if (/too-many/.test(c)) return "Too many attempts. Please wait a few minutes and try again.";
    if (/network/.test(c)) return "Network error. Check your connection.";
    if (/user-disabled/.test(c)) return "This account has been disabled.";
    return "Could not sign in" + (c ? " (" + c + ")" : "") + ".";
  }
  function friendlyAuthError(e) {
    var c = e && e.code || "";
    if (/email-already-in-use/.test(c)) return "This email already has an account. Sign in instead.";
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return "Incorrect email or password.";
    if (/weak-password/.test(c)) return "Choose a password with at least 8 characters.";
    if (/popup-closed-by-user/.test(c)) return "The sign-in window was closed before completing sign-in.";
    if (/account-exists-with-different-credential/.test(c)) return "This email already uses another sign-in method. Sign in with that method first.";
    if (/operation-not-allowed/.test(c)) return "This sign-in provider is not enabled in Firebase Authentication yet.";
    if (/unauthorized-domain/.test(c)) return "This website domain is not authorised in Firebase Authentication.";
    if (/too-many/.test(c)) return "Too many attempts. Please wait a few minutes and try again.";
    if (/network/.test(c)) return "Network error. Check your connection.";
    if (/user-disabled/.test(c)) return "This account has been disabled.";
    return "Could not complete sign-in" + (c ? " (" + c + ")" : "") + ".";
  }
  function currentAuthName(result) { var u = result && result.user ? result.user : result; return u || S.auth.user || {}; }
  function submitGuestIdentity(u, details) {
    var uid = u && u.uid; if (!uid) return Promise.reject(new Error("No authenticated user was returned."));
    var seed = { name: details.name || u.displayName || "", email: details.email || u.email || "", phone: details.phone || "", whatsapp: details.whatsapp || "", country: details.country || "Kenya", provider: (u.providerData && u.providerData[0] && u.providerData[0].providerId) || "password" };
    return window.JPFB.getProfile(uid).then(function (teamProfile) {
      if (teamProfile && teamProfile.active !== false && ROLE_RANK[teamProfile.role]) { S.auth.profile = teamProfile; S.auth.status = "in"; Data.startCloud(ROLE_RANK[teamProfile.role]); return null; }
      return window.JPFB.getGuestProfile(uid).then(function (existing) {
        var merged = Object.assign({}, existing || {}, Object.keys(seed).reduce(function (out, k) { if (seed[k] && (!existing || !existing[k])) out[k] = seed[k]; return out; }, {}));
        return window.JPFB.saveGuestProfile(uid, merged).then(function () { applyGuestProfile(merged); S.auth.status = "guest"; return merged; });
      });
    });
  }
  function submitTeamRequest(u, details) {
    var uid = u && u.uid; if (!uid) return Promise.reject(new Error("Sign in before submitting an access request."));
    var role = ["staff", "admin", "owner"].includes(details.role) ? details.role : "staff";
    var data = { name: (details.name || u.displayName || "").trim(), email: (u.email || details.email || "").trim().toLowerCase(), requestedRole: role, provider: (u.providerData && u.providerData[0] && u.providerData[0].providerId) || u.providerId || "password" };
    if (!data.name || !data.email) return Promise.reject(new Error("Enter your name and use an account with a valid email address."));
    return window.JPFB.createTeamRequest(uid, data).then(function (req) { S.auth.request = req; S.auth.status = "pending"; S.auth.profile = null; return req; });
  }
  function handleProviderAuth(provider, context) {
    if (!fbReady()) { toast("Secure sign-in is not available. Please reload when Firebase is connected."); return; }
    S.guest.err = null; S.guest.busy = true; S.staff.apply.err = null; S.staff.apply.busy = true; render();
    window.JPFB.signInProvider(provider).then(function (result) {
      var u = currentAuthName(result);
      if (context === "guest") return submitGuestIdentity(u, { name: u.displayName, email: u.email }).then(function () {
        S.guest.busy = false;
        if (S.auth.profile && ROLE_RANK[S.auth.profile.role]) { location.hash = "#/staff"; toast("Team account recognised."); }
        else { toast("Guest account signed in."); if (route.next) location.hash = "#" + route.next; else { location.hash = "#/account"; render(); } }
      });
      if (context === "team") {
        // Social sign-in establishes identity only. The applicant must still
        // review their details, choose a role and explicitly submit the request.
        S.auth.user = { uid: u.uid, email: u.email || "", displayName: u.displayName || "", photoURL: u.photoURL || "" };
        S.staff.apply.email = u.email || S.staff.apply.email || "";
        S.staff.apply.name = S.staff.apply.name || u.displayName || "";
        S.staff.apply.busy = false; S.guest.busy = false; render();
        return;
      }
      // Staff login only authenticates identity; it never assigns a staff role.
      S.staff.apply.busy = false; S.guest.busy = false; location.hash = "#/staff";
    }).catch(function (er) {
      var msg = friendlyAuthError(er); S.guest.err = msg; S.staff.err = msg; S.staff.apply.err = msg;
      S.guest.busy = false; S.staff.apply.busy = false; render();
    });
  }
  function staffAction(act, t, e) {
    var id = t.getAttribute("data-id");
    switch (act) {
      case "guest-mode": S.guest.mode = t.getAttribute("data-mode") === "signup" ? "signup" : "login"; S.guest.err = null; render(); return true;
      case "guest-open-signup": S.guest.mode = "signup"; S.guest.err = null; render(); return true;
      case "guest-logout": window.JPFB.signOut().then(function () { S.guest.profile = null; S.guest.password = ""; location.hash = "#/account"; }).catch(function () { toast("Could not sign out. Try again."); }); return true;
      case "portal-nav-toggle": S.staff.navExpanded = !S.staff.navExpanded; render(); return true;
      case "staff-tab":
        var allowedTabs = STAFF_TABS.filter(function (x) { return staffRank() >= x[3]; }).map(function (x) { return x[0]; });
        if (!allowedTabs.includes(id)) { toast("Your account does not have access to that workspace."); return true; }
        S.staff.tab = id; S.staff.filter = "all"; S.staff.q = ""; render(); return true;
      case "staff-filter": S.staff.filter = id; render(); return true;
      case "chat-select": S.staff.chatSelected = id; S.staff.chatMessage = ""; render(); return true;
      case "period": if (staffRole() !== "owner") { toast("Executive analytics are owner-only."); return true; } S.staff.period = id; render(); return true;
      case "cal-nav": var mm = S.staff.calM + Number(t.getAttribute("data-d")), yy = S.staff.calY; if (mm < 0) { mm = 11; yy--; } if (mm > 11) { mm = 0; yy++; } S.staff.calM = mm; S.staff.calY = yy; render(); return true;
      case "staff-logout": Data.stopCloud(); if (staffMode() === "cloud") window.JPFB.signOut(); S.staff.pass = ""; S.staff.tab = "dashboard"; S.auth.profile = null; S.auth.status = "out"; render(); return true;
      case "staff-retry": window.location.reload(); return true;
      case "staff-reset":
        e.preventDefault(); if (!S.staff.email) { S.staff.err = "Enter your email above, then select “Forgot your password?”."; render(); return true; }
        window.JPFB.resetPassword(S.staff.email).then(function () { toast("Password reset email sent (if the account exists)."); }).catch(function () { toast("Could not send reset email."); }); return true;
      case "staff-notify": try { Notification.requestPermission().then(function () { render(); }); } catch (x) { /* ignore */ } return true;
      case "staff-open": var bk0 = Data.listBookings().filter(function (x) { return x.reference === id; })[0]; if (bk0) openModal({ type: "staffBooking", ref: id, notes: bk0.notes || "" }); return true;
      case "staff-status":
        var cur = Data.listBookings().filter(function (x) { return x.reference === id; })[0], nv = t.getAttribute("data-v");
        if (cur && nv === "confirmed") {
          var clash = Data.listBookings().filter(function (o) { return o.reference !== id && o.status === "confirmed" && o.accommodationId === cur.accommodationId && o.checkIn < cur.checkOut && cur.checkIn < o.checkOut; })[0];
          if (clash && !window.confirm("This overlaps confirmed booking " + clash.reference + " (" + formatDate(clash.checkIn) + " to " + formatDate(clash.checkOut) + ") for the same accommodation. Confirm anyway?")) return true;
        }
        Data.updateBooking(id, { status: nv, updatedAt: new Date().toISOString() }); logAct("set status to " + nv, id); toast("Marked " + nv); return true;
      case "staff-save-note": Data.updateBooking(S.modal.ref, { notes: S.modal.notes, updatedAt: new Date().toISOString() }); logAct("added a note", S.modal.ref); toast("Note saved"); return true;
      case "staff-pay":
        if (staffRank() < 2) { toast("Payment records are available to administrators and the owner only."); return true; }
        var p = S.modal.pay, amt = Math.round(Number(p.amount));
        if (!(amt > 0)) { toast("Enter a payment amount greater than 0."); return true; }
        var bk = Data.listBookings().filter(function (x) { return x.reference === id; })[0]; if (!bk) return true;
        if (amt > balanceOf(bk) && !window.confirm("This is more than the balance due (" + kes(balanceOf(bk)) + "). Record it anyway?")) return true;
        Data.updateBooking(id, { payments: (bk.payments || []).concat([{ id: "p" + Date.now(), at: new Date().toISOString(), amount: amt, method: p.method, ref: p.ref || "", by: staffName() }]), updatedAt: new Date().toISOString() });
        logAct("recorded payment " + kes(amt) + " (" + p.method + ")", id); S.modal.pay = { amount: "", method: "M-Pesa", ref: "" }; toast("Payment recorded"); return true;
      case "staff-print": if (staffRank() < 2) return true; printReceipt(id); return true;
      case "enq-status": Data.updateEnquiry(id, { status: t.getAttribute("data-v"), updatedAt: new Date().toISOString() }); logAct("marked enquiry " + t.getAttribute("data-v"), "", id); return true;
      case "staff-export": if (staffRank() < 2) { toast("Export access is restricted."); return true; } exportCsv(); return true;
      case "user-toggle": if (staffRank() < 2) { toast("Team management is restricted."); return true; } window.JPFB.updateUser(t.getAttribute("data-uid"), { active: t.getAttribute("data-active") === "1" }).then(function () { logAct("changed account access", ""); toast("Updated"); }).catch(function () { toast("Not allowed or failed."); }); return true;
      case "approve-team": {
        if (staffRank() < 2) { toast("Only management can approve team accounts."); return true; }
        var request = Data.listTeamRequests().filter(function (x) { return x.uid === id; })[0];
        if (!request) { toast("That application is no longer in the queue."); return true; }
        if (staffRole() === "admin" && request.requestedRole !== "staff") { toast("Only the owner can approve administrator or owner access."); return true; }
        if (!window.confirm("Approve " + (request.name || request.email) + " as " + (ROLE_LABEL[request.requestedRole] || request.requestedRole) + "?")) return true;
        window.JPFB.approveTeamRequest(id, request, { uid: S.auth.user.uid }).then(function () { logAct("approved team access as " + request.requestedRole, id, request.email || ""); toast("Team account approved."); S.staff.tab = "approvals"; render(); }).catch(function (err) { toast("Approval failed. Check Firestore rules (" + ((err && err.code) || "error") + ")."); });
        return true;
      }
      case "reject-team": {
        if (staffRank() < 2) { toast("Only management can review team applications."); return true; }
        var requestToReject = Data.listTeamRequests().filter(function (x) { return x.uid === id; })[0];
        if (!requestToReject) return true;
        if (staffRole() === "admin" && requestToReject.requestedRole !== "staff") { toast("Only the owner can reject privileged-role applications."); return true; }
        if (!window.confirm("Reject this team access request?")) return true;
        window.JPFB.rejectTeamRequest(id, { uid: S.auth.user.uid }).then(function () { logAct("rejected team access request", id, requestToReject.email || ""); toast("Request rejected."); render(); }).catch(function (err) { toast("Could not reject request (" + ((err && err.code) || "error") + ")."); });
        return true;
      }
      case "rates-save": {
        if (staffRank() < 2) { toast("Pricing controls are restricted."); return true; }
        var out = {}; $$("[data-rate]").forEach(function (i) { var k = i.getAttribute("data-rate").split(":"); (out[k[0]] = out[k[0]] || {})[k[1]] = Math.max(0, Math.round(Number(i.value) || 0)); });
        out._addons = {}; $$("[data-addon]").forEach(function (i) { out._addons[i.getAttribute("data-addon")] = Math.max(0, Math.round(Number(i.value) || 0)); });
        var done = function () { applyRates(out); logAct("updated prices", ""); toast("Prices saved"); render(); };
        if (Data.live()) window.JPFB.saveRates(out).then(done).catch(function () { toast("Could not save rates (check permissions)."); }); else { writeLocal("rates", out); done(); }
        return true;
      }
      case "photo-link": case "photo-reset": case "acc-photo-del": case "acc-photo-move": case "acc-photo-link": case "acc-photo-reset": case "gal-toggle": case "gal-del": case "gal-link":
        if (staffRank() < 2) { toast("Photo controls are restricted to management."); return true; }
        photoAction(act, t); return true;
      case "rates-reset": if (staffRank() < 2) { toast("Pricing controls are restricted."); return true; } if (window.confirm("Reset all rates to the built-in defaults?")) { if (Data.live()) window.JPFB.saveRates(null).catch(function () { /* ignore */ }); writeLocal("rates", null); location.reload(); } return true;
    }
    return false;
  }
  function applyRates(r) {
    if (!r) return;
    ACCOMMODATIONS.forEach(function (a) { if (r[a.id]) a.rates = Object.assign({}, a.rates, r[a.id]); });
    if (r._addons) Object.keys(r._addons).forEach(function (k) { if (ADD_ONS[k]) ADD_ONS[k].price = Number(r._addons[k]) || 0; });
  }

  /* ---------------------------------------------------------
     PHOTO MANAGER — admins and the owner replace site photos,
     accommodation photos and the client gallery.
     Stored in Firestore: settings/photos (layout) and
     settings/img-* (uploaded, resized images). Public read,
     admin/owner write (covered by the existing settings rule).
     --------------------------------------------------------- */
  var PH = { slots: {}, acc: {}, hidden: [], cats: {}, extra: [] };
  var IMG = {};
  function phNormalize(p) {
    p = p || {};
    return { slots: p.slots || {}, acc: p.acc || {}, hidden: p.hidden || [], cats: p.cats || {}, extra: p.extra || [] };
  }
  function phResolve(ref) {
    if (!ref) return "";
    if (ref.indexOf("slot:") === 0) return photoSrc(ref.slice(5));
    if (ref.indexOf("fs:") === 0) return IMG[ref.slice(3)] || "";
    return ref;
  }
  function phFsIds(p) {
    var ids = [], json = JSON.stringify(p || PH), re = /"fs:([A-Za-z0-9_-]+)"/g, m;
    while ((m = re.exec(json))) if (ids.indexOf(m[1]) < 0) ids.push(m[1]);
    return ids;
  }
  function allGallery() {
    var extra = PH.extra.map(function (e) { return { id: e.id, ref: e.ref, category: e.category || "Residences", alt: e.alt || "Jumeirah Palms Resort", aspect: "landscape", builtIn: false }; });
    return extra.concat(GALLERY_DEFAULTS).map(function (g) {
      return Object.assign({}, g, { category: PH.cats[g.id] || g.category, src: phResolve(g.ref), hidden: PH.hidden.indexOf(g.id) >= 0 });
    }).filter(function (g) { return !!g.src; });
  }
  function rebuildGallery() { GALLERY = allGallery().filter(function (g) { return !g.hidden; }); }
  function accDefaultImages(a) {
    if (!a._defaultImages) a._defaultImages = a.images.map(function (x) { return { ref: x.ref || x.src, alt: x.alt }; });
    return a._defaultImages;
  }
  function accImageRefs(a) { return (PH.acc[a.id] || accDefaultImages(a)).map(function (x) { return { ref: x.ref, alt: x.alt || a.name }; }); }
  function applyPhotos() {
    PHOTO_SLOTS.forEach(function (p) { PHOTOS[p[0]].file = (PH.slots[p[0]] && phResolve(PH.slots[p[0]])) || PHOTO_DEFAULTS[p[0]]; });
    ACCOMMODATIONS.forEach(function (a) {
      accDefaultImages(a);
      var list = accImageRefs(a).map(function (x) { return { ref: x.ref, src: phResolve(x.ref), alt: x.alt }; }).filter(function (x) { return !!x.src; });
      a.images = list.length ? list : accDefaultImages(a).map(function (x) { return { ref: x.ref, src: phResolve(x.ref), alt: x.alt }; });
    });
    rebuildGallery();
  }
  function phCanCloud() { return fbReady() && S.auth && S.auth.status === "in" && staffRank() >= 2; }
  var Photos = {
    loadLocal: function () {
      PH = phNormalize(readLocal("photos", null));
      phFsIds().forEach(function (id) { var v = readLocal("img:" + id, ""); if (v) IMG[id] = v; });
      applyPhotos();
    },
    loadCloud: function () {
      var f = window.JPFB; if (!f || !f.getPhotos) return;
      f.getPhotos().then(function (p) {
        if (!p) return;
        var next = phNormalize(p);
        return Promise.all(phFsIds(next).filter(function (id) { return !IMG[id]; }).map(function (id) {
          return f.getImage(id).then(function (src) { if (src) IMG[id] = src; }).catch(function () { /* skip missing */ });
        })).then(function () {
          PH = next; applyPhotos();
          writeLocal("photos", PH);
          var ae = document.activeElement, typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
          if (!typing && !S.modal) render();
        });
      }).catch(function () { /* keep defaults */ });
    },
    save: function () {
      writeLocal("photos", PH);
      if (phCanCloud()) return window.JPFB.savePhotos(PH);
      return Promise.resolve();
    },
    storeImage: function (dataUrl) {
      var id = "img-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      IMG[id] = dataUrl;
      if (phCanCloud()) return window.JPFB.saveImage(id, dataUrl).then(function () { return "fs:" + id; });
      try { localStorage.setItem(PREFIX + "img:" + id, JSON.stringify(dataUrl)); } catch (e) { return Promise.reject(new Error("This browser is out of space for photos.")); }
      return Promise.resolve("fs:" + id);
    },
    cleanup: function (before) {
      var still = phFsIds();
      before.filter(function (id) { return still.indexOf(id) < 0; }).forEach(function (id) {
        delete IMG[id];
        try { localStorage.removeItem(PREFIX + "img:" + id); } catch (e) { /* ignore */ }
        if (phCanCloud() && window.JPFB.deleteImage) window.JPFB.deleteImage(id).catch(function () { /* ignore */ });
      });
    }
  };
  Photos.loadLocal();

  function compressImage(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) { rej(new Error("Please choose an image file.")); return; }
      var reader = new FileReader();
      reader.onerror = function () { rej(new Error("Could not read that file.")); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { rej(new Error("That image could not be opened.")); };
        img.onload = function () {
          var max = 1600, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
          var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
          var ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
          var q = 0.84, out = c.toDataURL("image/jpeg", q);
          while (out.length > 850000 && q > 0.4) { q -= 0.08; out = c.toDataURL("image/jpeg", q); }
          if (out.length > 850000) { c.width = Math.round(c.width * 0.7); c.height = Math.round(c.height * 0.7); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL("image/jpeg", 0.7); }
          res(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function phCommit(msg) {
    var before = phFsIds(JSON.parse(JSON.stringify(PH._before || {})));
    delete PH._before;
    applyPhotos();
    return Photos.save().then(function () { Photos.cleanup(before); logAct(msg, ""); toast("Saved. Guests see the change now."); render(); })
      .catch(function (err) { toast("Could not save photos (" + ((err && (err.code || err.message)) || "error") + ")."); render(); });
  }
  function phMark() { PH._before = JSON.parse(JSON.stringify(PH)); }
  function askImageLink() {
    var url = window.prompt("Paste the photo link (it must start with https://)");
    if (!url) return "";
    url = url.trim();
    if (!/^https:\/\/\S+$/i.test(url)) { toast("That link does not look like an https:// photo link."); return ""; }
    return url;
  }
  function slotLabel(slot) { var p = PHOTO_SLOTS.filter(function (x) { return x[0] === slot; })[0]; return p ? p[1] : slot; }

  function photosHtml() {
    var slots = PHOTO_SLOTS.map(function (p) {
      var changed = !!PH.slots[p[0]];
      return '<figure class="ph-card"><div class="ph-thumb"><img src="' + esc(photoSrc(p[0])) + '" alt="' + esc(p[1]) + '" loading="lazy"></div>' +
        '<figcaption><b>' + esc(p[1]) + '</b><span>' + (changed ? "Replaced" : "Original") + '</span></figcaption>' +
        '<div class="ph-actions"><label class="ph-btn ph-btn-main" title="Upload a new photo">' + icon("upload") + '<span>Replace</span><input type="file" accept="image/*" data-photo-slot="' + p[0] + '" class="sr-only"></label>' +
        '<button type="button" class="ph-btn" data-act="photo-link" data-id="' + p[0] + '" title="Use a photo link" aria-label="Use a photo link for ' + esc(p[1]) + '">' + icon("link") + '</button>' +
        (changed ? '<button type="button" class="ph-btn" data-act="photo-reset" data-id="' + p[0] + '" title="Restore original" aria-label="Restore original ' + esc(p[1]) + ' photo">' + icon("reset") + '</button>' : '') + '</div></figure>';
    }).join("");
    var accs = ACCOMMODATIONS.map(function (a) {
      var list = accImageRefs(a);
      return '<div class="ph-acc"><div class="ph-acc-head"><h4>' + esc(a.name) + '</h4><div class="ph-acc-tools">' +
        '<button type="button" class="ph-btn" data-act="acc-photo-link" data-acc="' + a.id + '">' + icon("link") + '<span>Add link</span></button>' +
        (PH.acc[a.id] ? '<button type="button" class="ph-btn" data-act="acc-photo-reset" data-acc="' + a.id + '">' + icon("reset") + '<span>Restore</span></button>' : '') + '</div></div>' +
        '<ul class="ph-strip">' + list.map(function (x, i) {
          return '<li><img src="' + esc(phResolve(x.ref)) + '" alt="' + esc(x.alt) + '" loading="lazy">' + (i === 0 ? '<em>Cover</em>' : '') +
            '<div class="ph-strip-tools">' +
            (i > 0 ? '<button type="button" data-act="acc-photo-move" data-acc="' + a.id + '" data-i="' + i + '" data-d="-1" aria-label="Move earlier">' + icon("chevron-left") + '</button>' : '') +
            (i < list.length - 1 ? '<button type="button" data-act="acc-photo-move" data-acc="' + a.id + '" data-i="' + i + '" data-d="1" aria-label="Move later">' + icon("chevron-right") + '</button>' : '') +
            (list.length > 1 ? '<button type="button" data-act="acc-photo-del" data-acc="' + a.id + '" data-i="' + i + '" aria-label="Remove photo">' + icon("trash") + '</button>' : '') +
            '</div></li>';
        }).join("") +
        '<li class="ph-add"><label>' + icon("plus") + '<span>Add photos</span><input type="file" accept="image/*" multiple data-acc-upload="' + a.id + '" class="sr-only"></label></li></ul></div>';
    }).join("");
    var gal = allGallery();
    var galCards = gal.map(function (g) {
      return '<div class="ph-gcard' + (g.hidden ? ' is-hidden' : '') + '"><img src="' + esc(g.src) + '" alt="' + esc(g.alt) + '" loading="lazy">' +
        '<div class="ph-gtools"><select data-gal-cat="' + esc(g.id) + '" aria-label="Category">' + GALLERY_CATS.map(function (c) { return '<option' + (c === g.category ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join("") + '</select>' +
        '<button type="button" data-act="gal-toggle" data-id="' + esc(g.id) + '" title="' + (g.hidden ? "Show in gallery" : "Hide from gallery") + '" aria-label="' + (g.hidden ? "Show in gallery" : "Hide from gallery") + '">' + icon(g.hidden ? "eye-off" : "eye") + '</button>' +
        (!g.builtIn ? '<button type="button" data-act="gal-del" data-id="' + esc(g.id) + '" title="Delete photo" aria-label="Delete photo">' + icon("trash") + '</button>' : '') + '</div></div>';
    }).join("");
    var shown = gal.filter(function (g) { return !g.hidden; }).length;
    return '<div class="ph-admin">' +
      (S.staff.photoBusy ? '<p class="ph-busy" role="status">' + esc(S.staff.photoBusy) + '</p>' : '') +
      '<section class="ph-sec"><div class="ph-sec-head"><h3 class="serif">Website photos</h3><p class="small muted">The main photos used on the home page, page headers and sections. Uploads are resized automatically.</p></div><div class="ph-grid">' + slots + '</div></section>' +
      '<section class="ph-sec"><div class="ph-sec-head"><h3 class="serif">Accommodation photos</h3><p class="small muted">The first photo is the cover on each residence card.</p></div>' + accs + '</section>' +
      '<section class="ph-sec"><div class="ph-sec-head"><h3 class="serif">Client gallery</h3><p class="small muted">' + shown + ' of ' + gal.length + ' photos are visible to guests on the Gallery page.</p></div>' +
      '<div class="ph-gal-bar"><label class="ph-field"><span>Add to</span><select id="ph-gal-cat">' + GALLERY_CATS.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join("") + '</select></label>' +
      '<label class="ph-btn ph-btn-main">' + icon("upload") + '<span>Upload photos</span><input type="file" accept="image/*" multiple data-gal-upload="1" class="sr-only"></label>' +
      '<button type="button" class="ph-btn" data-act="gal-link">' + icon("link") + '<span>Add by link</span></button></div>' +
      '<div class="ph-ggrid">' + galCards + '</div></section></div>';
  }

  function photoAction(act, t) {
    var id = t.getAttribute("data-id"), accId = t.getAttribute("data-acc"), a = accId ? findAcc(accId) : null, url, list;
    phMark();
    switch (act) {
      case "photo-link": url = askImageLink(); if (!url) return; PH.slots[id] = url; phCommit("replaced the " + slotLabel(id) + " photo"); return;
      case "photo-reset": delete PH.slots[id]; phCommit("restored the original " + slotLabel(id) + " photo"); return;
      case "acc-photo-link": url = askImageLink(); if (!url || !a) return; PH.acc[a.id] = accImageRefs(a).concat([{ ref: url, alt: a.name }]); phCommit("added a photo to " + a.name); return;
      case "acc-photo-reset": if (!a) return; delete PH.acc[a.id]; phCommit("restored the original photos for " + a.name); return;
      case "acc-photo-del": {
        if (!a || !window.confirm("Remove this photo from " + a.name + "?")) return;
        list = accImageRefs(a); list.splice(Number(t.getAttribute("data-i")), 1); PH.acc[a.id] = list; phCommit("removed a photo from " + a.name); return;
      }
      case "acc-photo-move": {
        if (!a) return;
        list = accImageRefs(a); var i = Number(t.getAttribute("data-i")), j = i + Number(t.getAttribute("data-d"));
        if (j < 0 || j >= list.length) return;
        var tmp = list[i]; list[i] = list[j]; list[j] = tmp; PH.acc[a.id] = list; phCommit("reordered photos for " + a.name); return;
      }
      case "gal-toggle": {
        var k = PH.hidden.indexOf(id);
        if (k >= 0) PH.hidden.splice(k, 1); else PH.hidden.push(id);
        phCommit((k >= 0 ? "showed" : "hid") + " a gallery photo"); return;
      }
      case "gal-del": {
        if (!window.confirm("Delete this photo from the gallery?")) return;
        PH.extra = PH.extra.filter(function (e) { return e.id !== id; }); delete PH.cats[id];
        phCommit("deleted a gallery photo"); return;
      }
      case "gal-link": {
        url = askImageLink(); if (!url) return;
        var sel = $("#ph-gal-cat");
        PH.extra.unshift({ id: "x-" + Date.now().toString(36), ref: url, category: sel ? sel.value : GALLERY_CATS[0], alt: "Jumeirah Palms Resort" });
        phCommit("added a gallery photo"); return;
      }
    }
  }

  function uploadFiles(files, onEach, done) {
    files = Array.prototype.slice.call(files || []);
    if (!files.length) return;
    var n = 0, refs = [];
    S.staff.photoBusy = "Uploading " + files.length + " photo" + (files.length > 1 ? "s" : "") + "…"; render();
    files.reduce(function (p, file) {
      return p.then(function () {
        return compressImage(file).then(Photos.storeImage).then(function (ref) { refs.push(ref); onEach(ref, file); n++; S.staff.photoBusy = "Uploaded " + n + " of " + files.length + "…"; });
      });
    }, Promise.resolve()).then(function () { S.staff.photoBusy = ""; done(refs); })
      .catch(function (err) { S.staff.photoBusy = ""; toast((err && err.message) || "Upload failed."); if (refs.length) done(refs); else render(); });
  }
  document.addEventListener("change", function (e) {
    var el = e.target; if (!el || !el.getAttribute) return;
    var slot = el.getAttribute("data-photo-slot"), accUp = el.getAttribute("data-acc-upload"), galUp = el.getAttribute("data-gal-upload"), galCat = el.getAttribute("data-gal-cat");
    if (!slot && !accUp && !galUp && !galCat) return;
    e.stopImmediatePropagation();
    if (staffRank() < 2) { toast("Photo controls are restricted to management."); return; }
    if (galCat) { phMark(); PH.cats[galCat] = el.value; phCommit("moved a gallery photo to " + el.value); return; }
    if (slot) {
      phMark();
      uploadFiles(el.files ? [el.files[0]] : [], function (ref) { PH.slots[slot] = ref; }, function () { phCommit("uploaded a new " + slotLabel(slot) + " photo"); });
      return;
    }
    if (accUp) {
      var a = findAcc(accUp); if (!a) return;
      phMark(); var base = accImageRefs(a);
      uploadFiles(el.files, function (ref) { base.push({ ref: ref, alt: a.name }); }, function (refs) { PH.acc[a.id] = base; phCommit("added " + refs.length + " photo" + (refs.length > 1 ? "s" : "") + " to " + a.name); });
      return;
    }
    if (galUp) {
      var sel = $("#ph-gal-cat"), cat = sel ? sel.value : GALLERY_CATS[0];
      phMark();
      uploadFiles(el.files, function (ref, file) {
        PH.extra.unshift({ id: "x-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ref: ref, category: cat, alt: (file && file.name ? file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ") : "Jumeirah Palms Resort") });
      }, function (refs) { phCommit("added " + refs.length + " gallery photo" + (refs.length > 1 ? "s" : "")); });
    }
  }, true);

  function loadProfile(u) {
    window.JPFB.getProfile(u.uid).then(function (p) {
      if (p && p.active !== false && ROLE_RANK[p.role]) {
        S.auth.profile = p; S.auth.request = null; S.auth.status = "in"; S.auth.err = null; Data.startCloud(ROLE_RANK[p.role]);
        if (!isStaffRoute() && p.role) { /* Team members may browse the guest site without receiving guest-profile access. */ }
      } else if (isStaffRoute()) {
        return window.JPFB.getTeamRequest(u.uid).then(function (req) {
          S.auth.request = req; S.auth.status = req && req.status === "pending" ? "pending" : "noaccess";
          S.auth.err = p && p.active === false ? "account disabled" : (req && req.status === "rejected" ? "request rejected" : "account awaiting approval or access request");
          render();
        });
      } else {
        return window.JPFB.getGuestProfile(u.uid).then(function (gp) {
          if (!gp) return window.JPFB.saveGuestProfile(u.uid, { name: u.displayName || "", email: u.email || "", phone: "", whatsapp: "", country: "Kenya", provider: u.providerId || "password" }).then(function () { return window.JPFB.getGuestProfile(u.uid); });
          return gp;
        }).then(function (gp) { applyGuestProfile(gp || {}); S.auth.status = "guest"; if (route.path === "/account" || route.path === "/booking") render(); });
      }
      if (isStaffRoute() || route.path === "/account" || route.path === "/team-access") render();
    }).catch(function (err) {
      if (isStaffRoute()) { S.auth.status = "noaccess"; S.auth.err = (err && err.code) || "could not read profile"; render(); }
      else { S.auth.status = "guest"; S.guest.err = "Could not load your saved details. Please try again."; if (route.path === "/account") render(); }
    });
  }
  function initCloud() {
    var f = window.JPFB; if (!f || !f.ready || cloudInit) return; cloudInit = true;
    f.getRates().then(function (r) { if (r) { applyRates(r); if (!isStaffRoute()) render(); } }).catch(function () { /* optional */ });
    Photos.loadCloud();
    f.onAuth(function (u) {
      S.auth.user = u; S.auth.profile = null; S.auth.request = null;
      if (!u) { Data.stopCloud(); S.auth.status = "out"; S.guest.profile = null; if (isStaffRoute() || route.path === "/account" || route.path === "/team-access") render(); return; }
      S.auth.status = "loading"; if (isStaffRoute() || route.path === "/account" || route.path === "/team-access") render(); loadProfile(u);
    });
    if (!isStaffRoute()) render();
  }
  window.addEventListener("jpfb-ready", initCloud);
  if (window.JPFB && window.JPFB.ready) setTimeout(initCloud, 0);
  window.addEventListener("jpfb-failed", function () { if (isStaffRoute()) render(); });
  setTimeout(function () { if (!window.JPFB && !window.JPFB_FAILED) { window.JPFB_FAILED = true; if (isStaffRoute()) render(); } }, 9000);

  /* live updates: new customer orders pop up on the staff screen */
  function staffSync() {
    if (!isStaffRoute() || staffMode() !== "cloud" || S.auth.status !== "in") return;
    var b = Data.listBookings(), e = Data.listEnquiries(), sig = JSON.stringify([b, e]);
    if (seen.sig === null) { seen.sig = sig; seen.b = b.length; seen.e = e.length; if (Data.live()) render(); return; }
    if (sig === seen.sig) return;
    var nb = b.length - seen.b, ne = e.length - seen.e;
    if (nb > 0) { toast("New reservation request " + b[0].reference + " — " + b[0].guest.fullName); beep(); desktopNotify("New reservation request", b[0].guest.fullName + " · " + b[0].reference); }
    if (ne > 0) { toast("New enquiry from " + e[0].name); beep(); desktopNotify("New enquiry", e[0].name); }
    seen.sig = sig; seen.b = b.length; seen.e = e.length;
    var ae = document.activeElement, typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && !ae.hasAttribute("data-live");
    if (S.modal && S.modal.type === "staffBooking") { if (!typing) renderModal(true); }
    if (!S.modal && !typing) render();
  }
  Data.subscribe(staffSync);
  setInterval(function () { if (!Data.live()) staffSync(); }, 4000);

  /* ---------------------------------------------------------
     8. SHELL: navigation, footer, modals
     --------------------------------------------------------- */
  var NAV_LINKS = [["/accommodations", "Accommodations"], ["/amenities", "Amenities & Dining"], ["/offers", "Offers & Long-Stay"], ["/location", "Location"], ["/contact", "Contact"]];
  var MORE_LINKS = [["/about", "About"], ["/gallery", "Gallery"], ["/faq", "FAQ"]];
  var RADIAL_LINKS = [
    ["/accommodations", "Accommodations", "bed"],
    ["/amenities", "Amenities & Dining", "utensils"],
    ["/offers", "Offers & Long-Stay", "percent"],
    ["/location", "Location", "map-pin"],
    ["/contact", "Contact", "phone"],
    ["/about", "About", "info"],
    ["/gallery", "Gallery", "image"],
    ["/faq", "Questions", "help"]
  ];
  var route = { path: "/", parts: [] };
  function isActive(p) { return route.path === p || route.path.indexOf(p + "/") === 0; }
  function currencySwitch() {
    return '<div class="currency" role="group" aria-label="Display currency" title="Approximate rate: 1 USD = ' + USD_TO_KES + ' KES">' +
      ["KES", "USD"].map(function (c) { return '<button type="button" data-act="cur" data-v="' + c + '" aria-pressed="' + (S.currency === c) + '">' + c + "</button>"; }).join("") + "</div>";
  }
  function renderRadialMenu() {
    var n = RADIAL_LINKS.length;
    var links = RADIAL_LINKS.map(function (l, i) {
      var ang = (-90 + i * 360 / n) * Math.PI / 180;
      return '<a class="orb-item" style="--x:' + Math.cos(ang).toFixed(4) + ';--y:' + Math.sin(ang).toFixed(4) + ';--d:' + (i * 28) + 'ms" href="#' + l[0] + '" data-act="radial-link" aria-label="' + esc(l[1]) + '" title="' + esc(l[1]) + '"' +
        (isActive(l[0]) ? ' aria-current="page"' : '') + '>' + icon(l[2]) + '</a>';
    }).join("");
    return '<section id="radial-navigation" class="orb-menu' + (S.menu ? ' open' : '') + '" aria-label="Resort navigation" aria-hidden="' + (!S.menu) + '">' +
      '<button type="button" class="orb-scrim" data-act="menu" aria-label="Close menu" tabindex="-1"></button>' +
      '<div class="orb-wheel">' + links + '<a class="orb-hub" href="#/" data-act="radial-link" aria-label="Jumeirah Palms home">' + logoMark() + '</a></div></section>';
  }
  function renderNav() {
    if (isStaffRoute()) { navRoot.innerHTML = ""; return; }
    var solid = window.scrollY > 40 || S.menu;
    navRoot.innerHTML = '<header class="header' + (solid ? " solid" : "") + '" id="site-header"><a href="#main" class="skip-link" data-act="skip">Skip to content</a>' +
      '<nav aria-label="Primary" class="nav"><a href="#/" aria-label="Jumeirah Palms & Resort home" style="flex-shrink:0">' + logo("") + "</a>" +
      '<ul class="nav-links">' + NAV_LINKS.map(function (l) { return '<li><a href="#' + l[0] + '"' + (isActive(l[0]) ? ' aria-current="page"' : "") + ">" + l[1] + "</a></li>"; }).join("") + "</ul>" +
      '<div class="nav-actions">' + currencySwitch() + btn("Book Now", { size: "sm", act: "book" }) + "</div>" +
      '<button type="button" class="menu-btn" aria-label="' + (S.menu ? "Close menu" : "Open menu") + '" aria-expanded="' + S.menu + '" aria-controls="mobile-drawer radial-navigation" data-act="menu">' + icon(S.menu ? "x" : "menu", "") + "</button></nav></header>" +
      '<div id="mobile-drawer" class="drawer' + (S.menu ? " open" : "") + '"><div class="drawer-inner"><ul>' + NAV_LINKS.concat(MORE_LINKS).map(function (l) { return '<li><a href="#' + l[0] + '"' + (isActive(l[0]) ? ' aria-current="page"' : "") + ">" + l[1] + "</a></li>"; }).join("") + "</ul>" +
      '<div class="flex" style="flex-direction:column;gap:20px;margin-top:32px"><div class="flex items-center justify-between"><span class="eyebrow">Currency</span>' + currencySwitch() + "</div>" + btn("Book Now", { size: "lg", block: true, act: "book" }) + "</div></div></div>" +
      renderRadialMenu();
    var header = $("#site-header");
    if (header) { var m = $(".menu-btn", header); if (m) m.querySelector("svg").style.cssText = "width:26px;height:26px"; }
  }
  function renderFooter() {
    if (isStaffRoute()) { footRoot.innerHTML = ""; return; }
    var cols = [
      ["Stay", [["/accommodations", "Accommodations"], ["/offers", "Offers & Long-Stay"], ["/booking", "Reserve your stay"], ["/gallery", "Gallery"]]],
      ["Discover", [["/about", "About us"], ["/amenities", "Amenities & Dining"], ["/location", "Location"], ["/faq", "FAQ"]]],
      ["Information", [["/contact", "Contact"], ["/privacy", "Privacy policy"], ["/terms", "Terms & conditions"], ["/staff", "Staff portal"]]]
    ];
    var items = [["/", "Home", "home"], ["/accommodations", "Stay", "bed"], ["/amenities", "Explore", "compass"], ["/contact", "Enquire", "message-square"]];
    footRoot.innerHTML = '<div class="page-pad"><footer class="footer on-dark"><div class="footer-top"><div>' + logo("light") +
      '<p class="about">Serviced residences on the Kenyan coast, where the Indian Ocean meets effortless luxury.</p><ul class="info-list" style="margin-top:24px"><li>' + icon("map-pin") + esc(SITE.address) + '</li><li style="align-items:center">' + icon("phone") + '<a href="' + SITE.phoneHref + '">' + SITE.phone + '</a></li><li style="align-items:center">' + icon("mail") + '<a href="mailto:' + SITE.email + '" class="break">' + SITE.email + '</a></li></ul>' +
      '<a class="wa" href="' + waUrl() + '" target="_blank" rel="noopener noreferrer">Chat on WhatsApp →</a></div>' +
      '<div class="footer-cols">' + cols.map(function (c) { return '<nav aria-label="' + c[0] + '"><h2>' + c[0] + "</h2><ul>" + c[1].map(function (l) { return '<li><a href="#' + l[0] + '">' + l[1] + "</a></li>"; }).join("") + "</ul></nav>"; }).join("") + "</div></div>" +
      '<div class="footer-bottom"><div><p>Rates are per room per night and are confirmed by the reservations team at booking.</p><p>&copy; ' + new Date().getFullYear() + " Jumeirah Palms &amp; Resort, Nyali, Mombasa. " + SITE.domain + "</p></div></div></footer></div>" +
      '<nav aria-label="Quick navigation" class="bottom-nav"><ul>' + items.map(function (i) {
        var on = i[0] === "/" ? route.path === "/" : isActive(i[0]);
        return '<li><a href="#' + i[0] + '"' + (on ? ' aria-current="page"' : "") + ">" + icon(i[2]) + '<span>' + i[1] + '</span></a></li>';
      }).join("") +
      '<li class="jp-wa-nav-item"><a class="jp-wa-nav" href="' + esc(waUrl(DEFAULT_WA)) + '" target="_blank" rel="noopener noreferrer" aria-label="Chat with Jumeirah Palms on WhatsApp">' + icon("whatsapp") + '<span>WhatsApp</span></a></li>' +
      '<li class="jp-login-nav-item"><details class="jp-login-menu jp-login-dock"><summary aria-label="Open login options" aria-haspopup="true"><span class="jp-login-mark">' + icon("users") + '</span><span>Login</span></summary><div class="jp-login-popover"><p class="jp-login-eyebrow">CHOOSE YOUR ACCESS</p><a href="#/account" class="jp-login-option"><span class="jp-login-option-icon">' + icon("compass") + '</span><span><b>Guest account</b><small>Sign in, create an account and save details</small></span>' + icon("arrow-up-right") + '</a><a href="#/staff" class="jp-login-option"><span class="jp-login-option-icon">' + icon("briefcase") + '</span><span><b>Staff</b><small>Day-to-day operations</small></span>' + icon("arrow-up-right") + '</a><a href="#/staff" class="jp-login-option"><span class="jp-login-option-icon">' + icon("shield") + '</span><span><b>Admin</b><small>Management and team access</small></span>' + icon("arrow-up-right") + '</a><a href="#/staff" class="jp-login-option"><span class="jp-login-option-icon">' + icon("building") + '</span><span><b>Owner</b><small>Full property oversight</small></span>' + icon("arrow-up-right") + '</a><p class="jp-login-note">New team members must apply and wait for admin or owner approval.</p><a class="jp-team-request-link" href="#/team-access">Request team access →</a></div></details></li>' +
      "</ul></nav>";
  }
  function waFabHref() {
    var d = S.draft, a = findAcc(d.accommodationId);
    if (!a && !d.checkIn) return waUrl(DEFAULT_WA);
    return waUrl(bookingWaMessage({ accName: a && a.name, checkIn: d.checkIn, checkOut: d.checkOut, adults: d.adults, children: d.children }));
  }

  /* ---- modals ---- */
  var lastFocus = null;
  function modalShell(title, desc, body, wide) {
    return '<div class="modal-root" role="presentation"><div class="modal-backdrop" data-act="modal-close" aria-hidden="true"></div><div class="modal' + (wide ? " w-2xl" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><button type="button" class="modal-close" data-act="modal-close" aria-label="Close dialog">' + icon("x") + "</button><h2>" + esc(title) + "</h2>" + (desc ? '<p class="modal-desc">' + esc(desc) + "</p>" : "") + '<div class="modal-body">' + body + "</div></div></div>";
  }
  function renderModal(keepFocus) {
    var m = S.modal, html = "";
    if (m && m.type === "rates") {
      var a = findAcc(m.id);
      html = modalShell("Rates: " + a.name, "Nightly rates by season, per room.",
        '<ul class="rate-list">' + SEASON_CAL.map(function (s) { return '<li><div><b>' + s.label + '</b><p class="xs muted">' + s.period + '</p></div><p class="amt">' + fmt(a.rates[s.season]) + "</p></li>"; }).join("") + "</ul>" +
        (a.customQuotation ? '<div class="mt-5">' + notice("This suite is priced by quotation. The amounts above are the starting price per night.") + "</div>" : "") +
        '<div class="mt-3">' + notice("Rates are per room per night." + (S.currency === "USD" ? " USD values are approximate (1 USD = " + USD_TO_KES + " KES)." : "")) + "</div>" +
        '<div class="flex flex-wrap gap-3 mt-6">' + btn("Book Now", { act: "book", attrs: ' data-acc="' + a.id + '"' }) + btn("View Details", { v: "outline", href: "#/accommodations/" + a.id, act: "modal-close" }) + "</div>");
    } else if (m && m.type === "amenity") {
      var c = AMENITIES.filter(function (x) { return x.id === m.id; })[0];
      html = modalShell(c.title, "", '<img src="' + esc(photoSrc(c.image)) + '" alt="' + esc(c.title) + '" style="aspect-ratio:16/9;width:100%;border-radius:16px;object-fit:cover;margin-bottom:20px"><p class="small" style="line-height:1.7;color:rgba(22,22,22,.75)">' + esc(c.description) + '</p><ul class="dot-list">' + c.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
        '<div class="mt-6">' + btn("Reserve your stay", { act: "book" }) + "</div>", true);
    } else if (m && m.type === "enquiry") {
      if (m.done) {
        html = modalShell("Corporate & long-stay enquiry", "", '<div class="text-center">' + icon("check-circle").replace('class="icon ', 'style="margin:0 auto;width:44px;height:44px;color:var(--gold-deep)" class="icon ') + '<p class="serif mt-4" style="font-size:1.875rem">' + (m.sent ? "Enquiry sent" : "Enquiry not delivered") + '</p><p class="small mt-3" style="max-width:448px;margin-left:auto;margin-right:auto;line-height:1.6;color:rgba(22,22,22,.7)">' + (m.sent ? "Thank you. Our team has received your enquiry and will respond with a tailored quotation." : "We could not deliver it online, so it was kept in this browser only and <strong>has not been sent</strong>. Please reach the team by WhatsApp or email.") + '</p><div class="flex flex-wrap gap-3 mt-6" style="justify-content:center">' +
          btn("Send via WhatsApp", { href: waUrl("Hello Jumeirah Palms & Resort. " + m.v.name + " here. I would like to enquire about " + m.etype.replace("-", " ") + " accommodation.\n" + m.v.message), ext: true }) + btn("Close", { v: "outline", act: "modal-close" }) + "</div></div>");
      } else {
        html = modalShell("Corporate & long-stay enquiry", "Tell us about your stay and we will respond with a tailored quotation.",
          '<form data-form="enquiry" novalidate class="stack-5" style="gap:16px">' + field({ label: "Enquiry type", tag: "select", path: "modal.etype", opts: [["corporate", "Corporate & relocation"], ["long-stay", "Long stay"], ["general", "General"]] }) +
          field({ label: "Full name", req: true, path: "modal.v.name", err: m.e.name, ac: "name" }) + '<div class="form-grid cols-2">' + field({ label: "Email", req: true, type: "email", path: "modal.v.email", err: m.e.email, ac: "email" }) + field({ label: "Phone", type: "tel", path: "modal.v.phone", err: m.e.phone, ac: "tel" }) + "</div>" +
          field({ label: "Your requirements", req: true, tag: "textarea", path: "modal.v.message", err: m.e.message, ph: "Dates, number of guests, length of stay…" }) + notice(fbReady() ? "Your enquiry goes straight to our reservations team." : "You appear to be offline. Please reach us on WhatsApp or email.") + btn("Submit enquiry", { type: "submit", block: true, size: "lg" }) + "</form>");
      }
    }
    if (m && m.type === "staffBooking") html = staffBookingModal(m);
    var wasOpen = !!modalRoot.firstChild;
    modalRoot.innerHTML = html;
    document.body.style.overflow = (html || S.lb !== null || S.menu) ? "hidden" : "";
    if (html && !keepFocus) {
      if (!wasOpen) lastFocus = document.activeElement;
      var f = $(".modal button, .modal input, .modal select, .modal textarea, .modal a", modalRoot); if (f) f.focus();
    }
    if (!html && wasOpen && lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { /* ignore */ } }
  }
  function openModal(m) { S.modal = m; renderModal(); }
  function closeModal() { S.modal = null; renderModal(); }

  function renderLightbox() {
    var root = $("#lb-root");
    root.innerHTML = S.lb !== null ? lightboxHtml() : "";
    document.body.style.overflow = (S.lb !== null || S.modal || S.menu) ? "hidden" : "";
    if (S.lb === null) { if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) {} } return; }
    var c = $(".lb2-close", root); if (c) c.focus({ preventScroll: true });
    var rail = $(".lb2-rail", root), on = $(".lb2-thumb.on", root);
    if (rail && on) {
      if (getComputedStyle(rail).flexDirection === "column") rail.scrollTop = on.offsetTop - (rail.clientHeight - on.offsetHeight) / 2;
      else rail.scrollLeft = on.offsetLeft - (rail.clientWidth - on.offsetWidth) / 2;
    }
    var list = galleryList(), n = list.length;
    [1, -1].forEach(function (d) { var x = list[(S.lb + d + n) % n]; if (x) { var im = new Image(); im.src = x.src; } });
  }

  /* ---------------------------------------------------------
     9. ROUTER + RENDER
     --------------------------------------------------------- */
  var TITLES = {
    "/": SITE.defaultTitle, "/about": "About", "/accommodations": "Accommodations", "/amenities": "Amenities & Dining", "/offers": "Offers & Long-Stay", "/gallery": "Gallery",
    "/location": "Location & Directions", "/contact": "Contact", "/faq": "Frequently Asked Questions", "/booking": "Reserve Your Stay", "/booking/summary": "Booking Request Summary", "/account": "Guest Account", "/team-access": "Request Team Access", "/staff": "Staff Portal", "/privacy": "Privacy Policy", "/terms": "Terms & Conditions"
  };
  function parseRoute() {
    var h = (location.hash || "").replace(/^#/, "");
    if (!h || h.charAt(0) !== "/") return { path: "/", parts: [] };
    var split = h.split("?"), path = split[0].replace(/\/+$/, "") || "/", query = new URLSearchParams(split[1] || "");
    return { path: path, parts: path.split("/").filter(Boolean), next: query.get("next") || "" };
  }
  function pageHtml() {
    var p = route.path, parts = route.parts;
    if (p === "/") return pHome();
    if (p === "/account") return guestAccountPage();
    if (p === "/team-access") return teamAccessPage();
    if (parts[0] === "staff") return pStaff();
    if (parts[0] === "accommodations" && parts[1]) return pDetail(parts[1]);
    var map = { "/about": pAbout, "/accommodations": pAccommodations, "/amenities": pAmenities, "/offers": pOffers, "/gallery": pGallery, "/location": pLocation, "/contact": pContact, "/faq": pFaq, "/booking": pBooking, "/booking/summary": pSummary, "/privacy": pPrivacy, "/terms": pTerms };
    if (map[p]) return map[p]();
    return pageHeader({ title: "Page not found" }) + '<div class="container text-center section"><p class="muted">We could not find that page.</p><div class="mt-6">' + btn("Back home", { href: "#/" }) + "</div></div>";
  }
  function setMeta() {
    var t = TITLES[route.path];
    if (route.parts[0] === "accommodations" && route.parts[1]) { var a = findAcc(route.parts[1]); t = a ? a.name : "Accommodation"; }
    document.title = !t ? SITE.name : (route.path === "/" ? t : t + " | " + SITE.name);
    var d = $('meta[name="description"]'); if (d) d.setAttribute("content", SITE.defaultDescription);
    var rb = $('meta[name="robots"]'); if (!rb) { rb = document.createElement("meta"); rb.name = "robots"; document.head.appendChild(rb); }
    rb.setAttribute("content", isStaffRoute() ? "noindex,nofollow" : "index,follow");
  }

  function render(opts) {
    opts = opts || {};
    var y = window.scrollY;
    app.innerHTML = pageHtml();
    renderNav(); renderFooter();
    afterRender();
    if (!opts.top) window.scrollTo({ top: y, behavior: "instant" });
  }
  function onRoute() {
    route = parseRoute();
    S.menu = false; S.lb = null; S.modal = null; seen.sig = null; S.staff.err = null;
    document.body.classList.toggle("staff-mode", isStaffRoute());
    if (route.path === "/booking") { S.step = 0; S.stayError = null; S.guestErrors = {}; }
    if (route.path !== "/accommodations") S.filter = S.filter;
    setMeta();
    render({ top: true });
    window.scrollTo({ top: 0, behavior: "instant" });
    renderModal(true); renderLightbox();
  }

  /* reveal on scroll */
  var io = null;
  function observeReveals() {
    var els = $$(".reveal:not(.in)", app);
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    if (!io) io = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -60px 0px" });
    els.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < window.innerHeight) e.classList.add("in"); else io.observe(e); });
  }
  function afterRender() { observeReveals(); initMaps(); }

  /* hero slideshow */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setInterval(function () {
    if (reduceMotion) return;
    var slides = $$(".hero-slide"); if (slides.length < 2) return;
    var cur = slides.findIndex(function (s) { return s.classList.contains("on"); });
    slides[cur].classList.remove("on"); slides[cur].setAttribute("aria-hidden", "true");
    var n = (cur + 1) % slides.length; slides[n].classList.add("on");
  }, 7000);

  /* ---------------------------------------------------------
     10. GOOGLE MAPS (optional — needs MAPS.apiKey)
     --------------------------------------------------------- */
  var mapsLoader = null, geoCache = {};
  function loadGoogleMaps() {
    if (window.google && window.google.maps) return Promise.resolve();
    if (mapsLoader) return mapsLoader;
    mapsLoader = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(MAPS.apiKey) + "&v=weekly";
      s.async = true; s.onload = res; s.onerror = function () { mapsLoader = null; rej(new Error("Maps failed")); };
      document.head.appendChild(s);
    });
    return mapsLoader;
  }
  var GOLD_PIN = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="60" viewBox="0 0 48 60"><path d="M24 2C12.4 2 3 11.2 3 22.6 3 38 24 58 24 58s21-20 21-35.4C45 11.2 35.6 2 24 2z" fill="#C5B37E" stroke="#161616" stroke-width="2"/><g fill="none" stroke="#161616" stroke-width="2" stroke-linecap="round"><path d="M13 31V23a11 11 0 0 1 22 0v8"/><path d="M24 31c.3-3 1-5.5 2-8"/></g></svg>');
  var TEAL_DOT = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22"><circle cx="11" cy="11" r="8" fill="#1E6B7B" stroke="#fff" stroke-width="3"/></svg>');

  function mapFallback(reason) {
    return '<div class="map-fallback">' + icon("compass") + '<p class="t">' + (reason === "no-key" ? "Interactive satellite map" : "The map could not be loaded") + '</p><p class="d">' +
      (reason === "no-key" ? "Add your Google Maps API key to MAPS.apiKey in script.js to enable the satellite, hybrid and tilted aerial view." : "Please check the API key, its restrictions and that the Maps JavaScript and Geocoding APIs are enabled. You can still open the location in Google Maps.") +
      '</p><div class="row"><a class="pill-link gold" href="' + exploreUrl() + '" target="_blank" rel="noopener noreferrer">Explore on Google Maps ' + icon("external") + '</a><a class="pill-link ghost" href="' + directionsUrl() + '" target="_blank" rel="noopener noreferrer">Directions ' + icon("navigation") + "</a></div></div>";
  }
  function initMaps() {
    $$("[data-map]", app).forEach(function (el) {
      if (!MAPS.apiKey) { el.innerHTML = mapFallback("no-key"); return; }
      el.innerHTML = '<div class="gmap" role="application" aria-label="Interactive satellite map of Jumeirah Palms & Resort"></div><div class="map-loading" role="status">Loading map…</div>';
      var variant = el.getAttribute("data-map"), cancelled = false;
      var observer = new MutationObserver(function () { if (!document.body.contains(el)) { cancelled = true; observer.disconnect(); } });
      observer.observe(app, { childList: true });
      window.gm_authFailure = function () { if (document.body.contains(el)) el.innerHTML = mapFallback("error"); };
      loadGoogleMaps().then(function () {
        var geocoder = new google.maps.Geocoder();
        function geocode(q) {
          if (geoCache[q]) return Promise.resolve(geoCache[q]);
          return new Promise(function (res) {
            geocoder.geocode({ address: q, region: "KE" }, function (r, st) {
              if (st === "OK" && r && r[0]) { var l = r[0].geometry.location; geoCache[q] = { lat: l.lat(), lng: l.lng() }; res(geoCache[q]); } else res(null);
            });
          });
        }
        var resolvedNote = false;
        return Promise.resolve(MAPS.verifiedCoordinates || geocode(MAPS.propertyQuery).then(function (c) { if (c) resolvedNote = true; return c; })).then(function (center) {
          if (cancelled) return;
          if (!center) { el.innerHTML = mapFallback("error"); return; }
          var map = new google.maps.Map($(".gmap", el), { center: center, zoom: MAPS.defaultZoom, mapTypeId: "satellite", tilt: 45, disableDefaultUI: true, gestureHandling: "cooperative", clickableIcons: false });
          var prop = new google.maps.Marker({ map: map, position: center, title: SITE.name, icon: { url: GOLD_PIN, scaledSize: new google.maps.Size(40, 50), anchor: new google.maps.Point(20, 50) }, zIndex: 10 });
          var box = document.createElement("div");
          box.style.cssText = "font-family:system-ui,sans-serif;max-width:230px;color:#161616;padding:2px";
          box.innerHTML = '<strong style="display:block;letter-spacing:.08em;font-size:12px;margin-bottom:4px">JUMEIRAH PALMS &amp; RESORT</strong><div style="font-size:12px">Nyali, Mombasa, Kenya.</div><div style="font-size:12px;margin:2px 0 10px">Telephone: ' + SITE.phone + '.</div>';
          var bb = document.createElement("button"); bb.type = "button"; bb.textContent = "BOOK YOUR STAY";
          bb.style.cssText = "background:#C5B37E;color:#161616;border:0;border-radius:999px;padding:9px 16px;font-weight:700;font-size:11px;letter-spacing:.14em;cursor:pointer";
          bb.addEventListener("click", function () { go("book"); }); box.appendChild(bb);
          var info = new google.maps.InfoWindow({ content: box });
          prop.addListener("click", function () { info.open({ map: map, anchor: prop }); });
          if (variant === "full") info.open({ map: map, anchor: prop });

          var lms = {};
          var ctl = { map: map, home: center, type: "satellite", focus: function (id) { var l = lms[id]; if (!l) return; map.panTo(l.marker.getPosition()); map.setZoom(15); l.info.open({ map: map, anchor: l.marker }); } };
          el._ctl = ctl;
          var done = Promise.resolve();
          if (variant === "full") {
            done = Promise.all(MAPS.landmarks.map(function (l) {
              return geocode(l.query).then(function (pos) {
                if (!pos || cancelled) return;
                var marker = new google.maps.Marker({ map: map, position: pos, title: l.name, icon: { url: TEAL_DOT, scaledSize: new google.maps.Size(22, 22), anchor: new google.maps.Point(11, 11) } });
                var li = new google.maps.InfoWindow({ content: '<strong style="font:600 12px system-ui;color:#161616">' + esc(l.name) + "</strong>" });
                marker.addListener("click", function () { li.open({ map: map, anchor: marker }); });
                lms[l.id] = { marker: marker, info: li };
                var row = $('[data-lm="' + l.id + '"]'); if (row) { $("[data-lm-link]", row).hidden = true; $("button", row).hidden = false; }
              });
            }));
          }
          return done.then(function () {
            if (cancelled) return;
            var load = $(".map-loading", el); if (load) load.remove();
            el.insertAdjacentHTML("beforeend",
              '<div class="map-ui map-types" role="group" aria-label="Map type">' + [["satellite", "Satellite"], ["roadmap", "Map"], ["hybrid", "Hybrid"]].map(function (t) { return '<button type="button" data-mact="type" data-v="' + t[0] + '" aria-pressed="' + (t[0] === "satellite") + '">' + t[1] + "</button>"; }).join("") + "</div>" +
              '<div class="map-ui map-ctrl"><button type="button" data-mact="zin" aria-label="Zoom in">' + icon("plus") + '</button><button type="button" data-mact="zout" aria-label="Zoom out">' + icon("minus") + '</button><button type="button" data-mact="reset" aria-label="Reset location">' + icon("reset") + '</button><button type="button" data-mact="expand" aria-label="Expand map" aria-pressed="false">' + icon("expand") + '</button><button type="button" data-mact="full" aria-label="Fullscreen"><span>FULL</span></button></div>' +
              '<div class="map-ui map-links"><a class="pill-link dark" href="' + directionsUrl() + '" target="_blank" rel="noopener noreferrer">' + icon("navigation") + ' Directions</a><a class="pill-link gold" href="' + exploreUrl() + '" target="_blank" rel="noopener noreferrer">Explore on Google Maps ' + icon("external") + "</a></div>" +
              (resolvedNote ? '<div class="map-ui map-note"><p>Pin placed by Google from the supplied address. Management must verify the exact property pin before launch.</p></div>' : ""));
          });
        });
      }).catch(function () { if (document.body.contains(el)) el.innerHTML = mapFallback("error"); });
    });
  }
  function mapAction(btnEl) {
    var el = btnEl.closest("[data-map]"), c = el && el._ctl; if (!c) return;
    var m = c.map, a = btnEl.getAttribute("data-mact");
    function setType(t) {
      c.type = t; m.setMapTypeId(t); m.setTilt(t === "roadmap" ? 0 : 45);
      $$('[data-mact="type"]', el).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === t)); });
      if (t !== "roadmap") setTimeout(function () {
        var note = $(".map-tilt", el);
        if ((m.getTilt() || 0) === 0) { if (!note) el.insertAdjacentHTML("beforeend", '<div class="map-ui map-note map-tilt"><p>45° imagery is not available at this location or zoom level in Google’s coverage.</p></div>'); }
        else if (note) note.remove();
      }, 600);
    }
    if (a === "type") setType(btnEl.getAttribute("data-v"));
    else if (a === "zin") m.setZoom((m.getZoom() || MAPS.defaultZoom) + 1);
    else if (a === "zout") m.setZoom((m.getZoom() || MAPS.defaultZoom) - 1);
    else if (a === "reset") { m.setCenter(c.home); m.setZoom(MAPS.defaultZoom); setType("satellite"); }
    else if (a === "expand") { var on = el.classList.toggle("expanded"); btnEl.setAttribute("aria-pressed", String(on)); btnEl.innerHTML = icon(on ? "shrink" : "expand"); setTimeout(function () { google.maps.event.trigger(m, "resize"); }, 50); }
    else if (a === "full") {
      if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(function () { el.classList.toggle("expanded"); });
      else el.classList.toggle("expanded");
    }
  }

  /* ---------------------------------------------------------
     11. EVENTS
     --------------------------------------------------------- */
  function go(act, accId, patch) {
    if (act === "book") {
      if (accId) S.draft.accommodationId = accId;
      if (patch) Object.keys(patch).forEach(function (k) { S.draft[k] = patch[k]; });
      if (location.hash === "#/booking") onRoute(); else location.hash = "#/booking";
    }
  }
  function carouselGo(car, to) {
    var imgs = $$("img", car), n = imgs.length;
    var cur = Number(car.getAttribute("data-i")) || 0, dir = to >= cur ? 1 : -1;
    to = (to + n) % n;
    for (var g = 0; g < n && imgs[to].classList.contains("bad"); g++) to = (to + dir + n) % n;
    var cap = $(".car-cap", car); if (cap) cap.textContent = imgs[to].getAttribute("alt") || "";
    imgs.forEach(function (im, i) { im.classList.toggle("on", i === to); im.setAttribute("aria-hidden", String(i !== to)); });
    $$(".dots button", car).forEach(function (d, i) { d.classList.toggle("on", i === to); d.setAttribute("aria-current", String(i === to)); });
    car.setAttribute("data-i", to);
    if (car.getAttribute("data-carousel") === "main") $$(".thumbs button").forEach(function (t, i) { t.setAttribute("aria-pressed", String(i === to)); });
  }


  document.addEventListener("click", function (e) {
    var providerButton = e.target.closest && e.target.closest("[data-auth-provider]");
    if (providerButton) { e.preventDefault(); handleProviderAuth(providerButton.getAttribute("data-auth-provider"), providerButton.getAttribute("data-auth-context") || "guest"); return; }
    var mact = e.target.closest("[data-mact]"); if (mact) { mapAction(mact); return; }
    var t = e.target.closest("[data-act]"); if (!t) return;
    var act = t.getAttribute("data-act"), id = t.getAttribute("data-id");
    switch (act) {
      case "guest-rate": {
        var chosenRating = Number(t.getAttribute("data-v"));
        if (!(chosenRating >= 1 && chosenRating <= 5 && Math.floor(chosenRating) === chosenRating)) return;
        if (!S.auth.user || S.auth.status !== "guest") {
          toast("Sign in to rate your stay.");
          location.hash = "#/account";
          return;
        }
        if (!fbReady() || S.guest.ratingBusy) { toast("Rating is unavailable right now. Try again shortly."); return; }
        S.guest.ratingBusy = true;
        render();
        window.JPFB.saveGuestProfile(S.auth.user.uid, { rating: chosenRating, ratingUpdatedAt: new Date().toISOString() }).then(function () {
          S.guest.rating = chosenRating; S.guest.ratingSaved = true; S.guest.ratingBusy = false;
          S.guest.profile = Object.assign({}, S.guest.profile || {}, { rating: chosenRating });
          toast("Thank you for rating your stay."); render();
        }).catch(function () {
          S.guest.ratingBusy = false; toast("Your rating could not be saved. Please try again."); render();
        });
        return;
      }
      case "menu": S.menu = !S.menu; renderNav(); document.body.style.overflow = S.menu ? "hidden" : ""; break;
      case "radial-link": e.preventDefault(); var radialHref = t.getAttribute("href"); S.menu = false; renderNav(); document.body.style.overflow = ""; if (radialHref && location.hash !== radialHref) location.hash = radialHref; break;
      case "skip": e.preventDefault(); var mn = $("#main"); if (mn) { mn.setAttribute("tabindex", "-1"); mn.focus(); } break;
      case "scroll-search": e.preventDefault(); var se = $("#search"); if (se) se.scrollIntoView({ behavior: "smooth" }); break;
      case "date-open":
        var dateInput = document.getElementById(t.getAttribute("data-target"));
        if (dateInput) {
          try { if (typeof dateInput.showPicker === "function") dateInput.showPicker(); else { dateInput.focus(); dateInput.click(); } }
          catch (dateErr) { dateInput.focus(); dateInput.click(); }
        }
        break;
      case "cur": S.currency = t.getAttribute("data-v"); writeLocal("currency", S.currency); render(); renderModal(true); break;
      case "book": e.preventDefault(); S.menu = false; document.body.style.overflow = ""; if (S.modal) { S.modal = null; renderModal(true); } go("book", t.getAttribute("data-acc")); break;
      case "book-est": e.preventDefault(); go("book", t.getAttribute("data-acc"), { checkIn: S.est.checkIn, checkOut: S.est.checkOut, adults: S.est.adults, children: S.est.children }); break;
      case "search-request": go("book", id, { checkIn: S.search.checkIn, checkOut: S.search.checkOut, adults: S.search.adults, children: S.search.children }); break;
      case "ctr": var path = t.getAttribute("data-path"), v = getVal(path) + Number(t.getAttribute("data-d"));
        v = Math.max(Number(t.getAttribute("data-min")), Math.min(Number(t.getAttribute("data-max")), v)); setPath(path, v); refresh(path); break;
      case "car": carouselGo(t.closest("[data-carousel]"), Number(t.closest("[data-carousel]").getAttribute("data-i")) + Number(t.getAttribute("data-d"))); break;
      case "car-go": carouselGo(t.closest("[data-carousel]"), Number(t.getAttribute("data-go"))); break;
      case "thumb": var mc = $('[data-carousel="main"]'); if (mc) carouselGo(mc, Number(t.getAttribute("data-go"))); break;
      case "filter": S.filter = id; render(); break;
      case "galcat": S.galCat = id; render(); break;
      case "lb": S.lb = Number(t.getAttribute("data-i")); lastFocus = t; renderLightbox(); break;
      case "lb-go": S.lb = Number(t.getAttribute("data-i")); renderLightbox(); break;
      case "lb-full": var lr = $("#lb-root"); if (document.fullscreenElement) { document.exitFullscreen(); } else if (lr && lr.requestFullscreen) { lr.requestFullscreen().catch(function () {}); } break;
      case "lb-close": S.lb = null; renderLightbox(); if (lastFocus && lastFocus.focus) lastFocus.focus(); break;
      case "lb-nav": var n = galleryList().length; S.lb = (S.lb + Number(t.getAttribute("data-d")) + n) % n; renderLightbox(); break;
      case "faq": S.faqOpen = S.faqOpen === id ? null : id; render(); break;
      case "rates": openModal({ type: "rates", id: id }); break;
      case "amenity": openModal({ type: "amenity", id: id }); break;
      case "enquiry": openModal({ type: "enquiry", etype: "corporate", v: { name: "", email: "", phone: "", message: "" }, e: {}, done: false }); break;
      case "modal-close": if (!(t.tagName === "A")) e.preventDefault(); closeModal(); break;
      case "lm": var full = $('[data-map="full"]'); if (full && full._ctl) full._ctl.focus(id); break;
      case "contact-again": S.contact = { v: { name: "", email: "", phone: "", message: "" }, e: {}, done: false }; render(); break;
      case "step0":
        var a0 = findAcc(S.draft.accommodationId), er = a0 ? validateStay(S.draft.checkIn, S.draft.checkOut) : "Please choose an accommodation.";
        S.stayError = er; if (!er) S.step = 1; render({ top: true }); window.scrollTo({ top: 0 }); break;
      case "step1":
        var g = S.draft.guest; S.guestErrors = validateGuest({ fullName: g.fullName, email: g.email, phone: g.phone, whatsapp: g.whatsapp || "", country: g.country, specialRequests: g.specialRequests || "" });
        if (!hasKeys(S.guestErrors)) S.step = 2; render(); break;
      case "step-back": S.step = Number(t.getAttribute("data-to")); render(); break;
      case "submit-booking": submitBooking(); break;
      case "reset-draft": S.draft = emptyDraft(); break;
      case "print": window.print(); break;
      default: staffAction(act, t, e);
    }
  });

  function refresh(path) {
    // re-render the section affected by a state change
    if (path.indexOf("est.") === 0) { var a = findAcc(S.est.accId), est = $("#estimator"); if (a && est) { est.innerHTML = estimatorHtml(a); return; } }
    if (path.indexOf("modal.") === 0) { renderModal(true); return; }
    render();
  }

  document.addEventListener("input", function (e) {
    var el = e.target; if (!el.getAttribute || !el.getAttribute("data-bind")) return;
    if (el.hasAttribute("data-rr")) return; // handled on change
    var p = el.getAttribute("data-bind"); setPath(p, el.value);
    if (p === "staff.chatMessage") {
      var chatSend = $("#jp-chat-send");
      if (chatSend) chatSend.href = waTo(chatSend.getAttribute("data-phone"), el.value || chatSend.getAttribute("data-default") || "");
    }
    if (el.hasAttribute("data-live")) { var lst = $("#staff-list"); if (lst) lst.innerHTML = staffListHtml(); return; }
    if (p.indexOf("draft.") === 0) { var fab = $("#wa-fab"); if (fab) fab.href = waFabHref(); }
  });
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute("data-act-change") === "user-role") {
      if (staffRole() !== "owner") { toast("Only the owner can change privileged roles."); render(); return; }
      window.JPFB.updateUser(el.getAttribute("data-uid"), { role: el.value }).then(function () { logAct("changed a role to " + el.value, ""); toast("Role updated"); }).catch(function () { toast("Not allowed or failed."); });
      return;
    }
    if (!el.getAttribute || !el.getAttribute("data-bind")) return;
    var p = el.getAttribute("data-bind");
    setPath(p, el.type === "checkbox" ? el.checked : el.value);
    if (el.hasAttribute("data-rr")) refresh(p);
    if (p.indexOf("draft.") === 0) { var fab = $("#wa-fab"); if (fab) fab.href = waFabHref(); }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target.getAttribute && e.target.getAttribute("data-form"); if (!f) return;
    e.preventDefault();
    if (f === "guest-login") {
      var g = S.guest; g.err = null;
      if (!fbReady()) { g.err = "Secure sign-in is unavailable. Reload when Firebase is connected."; render(); return; }
      if (!EMAIL_RE.test(g.email.trim()) || !g.password) { g.err = "Enter a valid email address and password."; render(); return; }
      g.busy = true; render();
      window.JPFB.signIn(g.email.trim(), g.password).then(function (cred) { return submitGuestIdentity(currentAuthName(cred), {}); }).then(function () { g.busy = false; g.password = ""; if (S.auth.profile && ROLE_RANK[S.auth.profile.role]) { location.hash = "#/staff"; toast("Team account recognised."); } else { toast("Welcome back. Your saved details are ready."); if (route.next) location.hash = "#" + route.next; else { location.hash = "#/account"; render(); } } }).catch(function (er) { g.busy = false; g.err = friendlyAuthError(er); render(); });
      return;
    }
    else if (f === "guest-signup") {
      var gs = S.guest; gs.err = null;
      if (!fbReady()) { gs.err = "Account creation needs a secure connection. Please reload when Firebase is available."; render(); return; }
      if (!gs.name.trim()) gs.err = "Enter your full name.";
      else if (!EMAIL_RE.test(gs.email.trim())) gs.err = "Enter a valid email address.";
      else if (gs.password.length < 8) gs.err = "Use a password with at least 8 characters.";
      if (gs.err) { render(); return; }
      gs.busy = true; render();
      window.JPFB.createAccount(gs.email.trim().toLowerCase(), gs.password).then(function (cred) { return submitGuestIdentity(currentAuthName(cred), gs); }).then(function () { gs.busy = false; gs.password = ""; toast("Your guest account is ready. Booking details will autofill."); if (route.next) location.hash = "#" + route.next; else { location.hash = "#/account"; render(); } }).catch(function (er) { gs.busy = false; gs.err = friendlyAuthError(er); render(); });
      return;
    }
    else if (f === "guest-profile") {
      var gp = S.guest; gp.err = null;
      if (!S.auth.user || S.auth.status !== "guest") { gp.err = "Sign in again to update your guest profile."; render(); return; }
      if (!gp.name.trim()) { gp.err = "Enter your full name."; render(); return; }
      gp.busy = true; render();
      window.JPFB.saveGuestProfile(S.auth.user.uid, { name: gp.name.trim(), email: gp.email.trim(), phone: gp.phone.trim(), whatsapp: gp.whatsapp.trim(), country: gp.country.trim() }).then(function () { gp.busy = false; applyGuestProfile({ name: gp.name.trim(), email: gp.email.trim(), phone: gp.phone.trim(), whatsapp: gp.whatsapp.trim(), country: gp.country.trim() }); toast("Guest details saved."); render(); }).catch(function (er) { gp.busy = false; gp.err = "Could not save your details. Check your connection and try again."; render(); });
      return;
    }
    else if (f === "team-register") {
      var ap = S.staff.apply; ap.err = null;
      if (!fbReady()) { ap.err = "Team registration needs Firebase Authentication."; render(); return; }
      if (!ap.name.trim()) ap.err = "Enter your full name.";
      else if (!S.auth.user && !EMAIL_RE.test(ap.email.trim())) ap.err = "Enter a valid work email address.";
      else if (!S.auth.user && ap.password.length < 8) ap.err = "Use a password with at least 8 characters.";
      if (ap.err) { render(); return; }
      ap.busy = true; render();
      var createTeamIdentity = S.auth.user ? Promise.resolve({ user: S.auth.user }) : window.JPFB.createAccount(ap.email.trim().toLowerCase(), ap.password);
      createTeamIdentity.then(function (cred) { return submitTeamRequest(currentAuthName(cred), ap); }).then(function () { ap.busy = false; ap.password = ""; toast("Application submitted. Access is locked until approval."); location.hash = "#/staff"; render(); }).catch(function (er) { ap.busy = false; ap.err = er && er.message && !er.code ? er.message : friendlyAuthError(er); render(); });
      return;
    }
    else if (f === "staff-login") {
      var st = S.staff; st.err = null;
      if (staffMode() !== "cloud") { st.err = "Secure sign-in is unavailable. Reload after Firebase reconnects."; render(); return; }
      if (!st.email || !st.pass) { st.err = "Enter your email and password."; render(); return; }
      S.auth.busy = true; render();
      window.JPFB.signIn(st.email.trim(), st.pass).then(function () { S.auth.busy = false; st.pass = ""; }).catch(function (er) { S.auth.busy = false; st.err = friendlyAuthError(er); render(); });
      return;
    }
    else if (f === "staff-user") {
      var nu = S.staff.nu, currentRole = staffRole(), allowedRole = currentRole === "owner" ? ["staff", "admin", "owner"] : (currentRole === "admin" ? ["staff"] : []);
      nu.e = {}; nu.err = null;
      if (!allowedRole.length) { nu.err = "Only an administrator or owner can create team accounts."; render(); return; }
      if (!allowedRole.includes(nu.role)) { nu.err = "Your role is not permitted to create that account type."; render(); return; }
      if (!nu.name.trim()) nu.e.name = "Enter a name.";
      if (!EMAIL_RE.test(nu.email.trim())) nu.e.email = "Enter a valid email.";
      if (nu.password.length < 8) nu.e.password = "At least 8 characters.";
      if (hasKeys(nu.e)) { render(); return; }
      S.auth.busy = true; render();
      window.JPFB.createStaffUser({ name: nu.name.trim(), email: nu.email.trim().toLowerCase(), role: nu.role, password: nu.password }).then(function () {
        toast("Account created for " + nu.email);
        S.staff.nu = { name: "", email: "", role: "staff", password: "", e: {}, err: null }; S.auth.busy = false; render();
      }).catch(function (er) {
        S.auth.busy = false;
        var code = String((er && er.code) || "").replace(/^functions\//, "");
        nu.err = code === "already-exists" || code === "email-already-exists" ? "That email already has an account." :
          code === "invalid-argument" ? "Check the name, email, role and password, then try again." :
          code === "permission-denied" || code === "unauthenticated" ? "Your account does not have permission to create this role." :
          code === "failed-precondition" ? "Your account is inactive or its team profile is missing." :
          code === "internal" || code === "unavailable" ? "The secure account service is unavailable. Confirm the Cloud Function has been deployed." :
          "Could not create the account (" + (code || "error") + ").";
        render();
      });
    }
    else if (f === "search") { runSearch(); render(); }
    else if (f === "contact") {
      var c = S.contact; c.e = validateContact(c.v);
      if (!hasKeys(c.e)) { saveEnquiry(c.v, "general", function (r) { c.done = true; c.sent = r.sent; render(); }); return; }
      render();
    } else if (f === "enquiry") {
      var m = S.modal; m.e = validateContact(m.v);
      if (!hasKeys(m.e)) { saveEnquiry(m.v, m.etype, function (r) { m.done = true; m.sent = r.sent; if (S.modal === m) renderModal(); }); return; }
      renderModal();
    }
  });

  function saveEnquiry(v, type, cb) {
    Data.addEnquiry({ id: "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: v.name, email: v.email, phone: v.phone, type: type, message: v.message, createdAt: new Date().toISOString(), status: "new" }).then(cb);
  }
  function submitBooking() {
    var d = S.draft, a = findAcc(d.accommodationId), b = bookingBreakdown(); if (!a || !b) return;
    if (S.busy) return; S.busy = true; render();
    var cloud = fbReady();
    var ref = "JPR-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2, 5);
    var lines = groupNights(b.nightly).map(function (g) { return { label: g.nights + " night" + (g.nights > 1 ? "s" : "") + " · " + SEASON_LABELS[g.season] + " @ " + kes(g.rate) + (d.rooms > 1 ? " x " + d.rooms + " rooms" : ""), amount: g.nights * g.rate * d.rooms }; })
      .concat(b.addOnLines.map(function (l) { return { label: l.label, amount: l.amount }; }));
    if (b.discount > 0) lines.push({ label: b.discountLabel, amount: -b.discount });
    var booking = { reference: ref, accommodationId: a.id, checkIn: d.checkIn, checkOut: d.checkOut, adults: d.adults, children: d.children, rooms: d.rooms, guest: JSON.parse(JSON.stringify(d.guest)), addOns: JSON.parse(JSON.stringify(d.addOns)), estimatedTotal: b.total, pricing: { lines: lines, total: b.total }, status: "pending", createdAt: new Date().toISOString(), isDemo: !cloud, notes: "", payments: [] };
    Data.addBooking(booking).then(function (res) {
      writeLocal("last-booking-request", Object.assign({}, booking, { sent: res.sent, mode: res.mode }));
      S.busy = false; location.hash = "#/booking/summary";
    });
  }

  /* carousel swipe */
  (function () {
    var x0 = null, y0 = 0, car0 = null;
    document.addEventListener("touchstart", function (e) { car0 = e.target.closest && e.target.closest("[data-carousel]"); if (!car0 || e.touches.length !== 1) { car0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (!car0) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0, c = car0; car0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) carouselGo(c, (Number(c.getAttribute("data-i")) || 0) + (dx < 0 ? 1 : -1));
    }, { passive: true });
  })();

  /* lightbox swipe */
  (function () {
    var x0 = null, y0 = 0, lbr = document.getElementById("lb-root");
    if (!lbr) return;
    lbr.addEventListener("touchstart", function (e) { if (e.target.closest(".lb2-rail") || e.touches.length !== 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    lbr.addEventListener("touchend", function (e) {
      if (x0 === null || S.lb === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { var n = galleryList().length; S.lb = (S.lb + (dx < 0 ? 1 : -1) + n) % n; renderLightbox(); }
    }, { passive: true });
  })();

  /* keyboard: modal focus trap + Escape, lightbox arrows */
  document.addEventListener("keydown", function (e) {
    if (S.lb !== null) {
      if (e.key === "Escape") { S.lb = null; renderLightbox(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var n = galleryList().length; S.lb = (S.lb + (e.key === "ArrowRight" ? 1 : -1) + n) % n; renderLightbox(); }
      return;
    }
    if (S.modal) {
      if (e.key === "Escape") { closeModal(); return; }
      if (e.key === "Tab") {
        var items = $$("a[href], button:not([disabled]), textarea, input, select", $(".modal", modalRoot)).filter(function (x) { return !x.hidden; });
        if (!items.length) return;
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (S.menu && e.key === "Escape") { S.menu = false; renderNav(); document.body.style.overflow = ""; }
  });

  window.addEventListener("scroll", function () {
    var h = $("#site-header"); if (h) h.classList.toggle("solid", window.scrollY > 40 || S.menu);
  }, { passive: true });
  document.addEventListener("fullscreenchange", function () {
    $$("[data-map]").forEach(function (m) { if (m._ctl) google.maps.event.trigger(m._ctl.map, "resize"); });
  });
  window.addEventListener("hashchange", function (e) {
    // in-page anchor like "#search" or "#main" is not a route
    var h = location.hash;
    if (h && h.charAt(1) !== "/" && h !== "") { return; }
    onRoute();
  });

  /* ---------------------------------------------------------
     Branded image loading state — shimmer + Jumeirah emblem.
     Applies to all real photo URLs, including route/modal content.
     --------------------------------------------------------- */
  function jpMarkImage(img) {
    if (!img || img.tagName !== "IMG" || img.dataset.jpSkeleton === "1") return;
    var src = img.getAttribute("src") || "";
    if (!src || src.indexOf("data:image/svg+xml") === 0) return;
    img.dataset.jpSkeleton = "1";
    img.classList.add("jp-image-loading");
    if (img.complete) {
      if (img.naturalWidth > 0) {
        img.classList.remove("jp-image-loading", "jp-image-error");
        img.classList.add("jp-image-ready");
      } else {
        img.classList.remove("jp-image-loading", "jp-image-ready");
        img.classList.add("jp-image-error");
      }
    }
  }
  function jpScanImages(root) {
    if (!root) return;
    if (root.nodeType === 1 && root.tagName === "IMG") jpMarkImage(root);
    if (root.querySelectorAll) root.querySelectorAll("img").forEach(jpMarkImage);
  }
  document.addEventListener("load", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.dataset.jpSkeleton === "1") {
      img.classList.remove("jp-image-loading", "jp-image-error");
      img.classList.add("jp-image-ready");
    }
  }, true);
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.dataset.jpSkeleton === "1") {
      img.classList.remove("jp-image-loading", "jp-image-ready");
      img.classList.add("jp-image-error");
    }
  }, true);

  document.addEventListener("click", function (e) {
    var pickedRole = e.target.closest && e.target.closest(".jp-login-option");
    if (pickedRole) {
      var roleMenu = pickedRole.closest(".jp-login-menu");
      if (roleMenu) roleMenu.removeAttribute("open");
    }
    $$(".jp-login-menu[open]").forEach(function (menu) {
      if (!menu.contains(e.target)) menu.removeAttribute("open");
    });
  });
  window.addEventListener("hashchange", function () {
    $$(".jp-login-menu[open]").forEach(function (menu) { menu.removeAttribute("open"); });
  });

  /* ---------------------------------------------------------
     12. BOOT
     --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    document.documentElement.classList.remove("no-js");
    navRoot = $("#nav-root"); app = $("#main"); footRoot = $("#foot-root"); modalRoot = $("#modal-root");
    if (!location.hash || location.hash.charAt(1) !== "/") { if (location.hash) history.replaceState(null, "", location.pathname + location.search + "#/"); }
    onRoute();
    jpScanImages(document);
    if (window.MutationObserver) {
      var jpImageObserver = new MutationObserver(function (records) {
        records.forEach(function (record) {
          record.addedNodes.forEach(function (node) {
            if (node.nodeType === 1) jpScanImages(node);
          });
        });
      });
      jpImageObserver.observe(document.body, { childList: true, subtree: true });
    }
  });
})();
