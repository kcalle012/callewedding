// Site Configuration
// Customize all content here to personalize your wedding website

const siteConfig = {
  // ============================================
  // SECRETS CONFIGURATION
  // ============================================
  // These are set in .env file, NOT here
  // Required secrets (all FREE - no credit card needed):
  // - GOOGLE_SERVICE_ACCOUNT_JSON (for photo upload & blessings)
  // - GOOGLE_DRIVE_FOLDER_ID (for photo storage)
  // - GOOGLE_SPREADSHEET_ID (for blessings & RSVP data)
  // - REACT_APP_RSVP_API_URL (optional: for RSVP form)
  // See README.md for complete free setup guide

  // ============================================
  // WEDDING TYPE
  // ============================================
  // Options: "hindu", "christian", "custom"
  // This determines which event presets are available
  weddingType: "custom", // Change to "christian" or "custom" as needed

  // ============================================
  // FEATURE FLAGS - Enable/disable features
  // ============================================
  // All features are enabled by default - set to false to disable any feature
  features: {
    homepage: { enabled: true, label: "Home" },
    ourStory: { enabled: true, label: "Our Story" },
    events: { enabled: true, label: "Events & RSVP" },
    photoGallery: { enabled: true, label: "Photo Gallery" },
    uploadPhotos: { enabled: true, label: "Upload Photos" },
    blessings: { enabled: true, label: "Blessings" },
    weddingParty: { enabled: true, label: "Wedding Party" },
    registry: { enabled: true, label: "Registry" },
    travel: { enabled: false, label: "Travel & Accommodation" },
    faq: { enabled: true, label: "FAQ" },
    timeline: { enabled: true, label: "Timeline" },
  },

  // ============================================
  // EVENT PRESETS
  // ============================================
  // Pre-built event templates based on wedding type
  // Use these as reference or copy to events array below
  eventPresets: {
    
    christian: [
      { name: "Rehearsal Dinner", description: "Pre-wedding dinner with close family and friends", dressCode: "Semi-formal" },
      { name: "Wedding Ceremony", description: "Church ceremony - join us as we say 'I do'", dressCode: "Formal" },
      { name: "Cocktail Hour", description: "Post-ceremony cocktails and mingling", dressCode: "Semi-formal" },
      { name: "Reception", description: "Wedding reception with dinner and dancing", dressCode: "Formal" },
      { name: "After Party", description: "Late night celebration", dressCode: "Casual" },
    ],
    custom: [
      { name: "Mass", description: "Mass will happen at 3:00pm at St. Peter's Roman Catholic Church in Belleville, NJ", dressCode: "Formal" },
      { name: "Reception", description: "Reception will take place at Il Villaggio at 6:00pm", dressCode: "Formal" }
    ], // User defines their own events
  },

  // Couple Information
  couple: {
    name1: "Kevin Calle",
    name2: "Gabriela Herrera",
    displayName: "Kevin and Gabriela Calle", // Used in navbar and footer
    name1Image: "/images/partner1.svg", // Path to partner 1's photo (replace with your image)
    name2Image: "/images/partner2.svg", // Path to partner 2's photo (replace with your image)
  },

  // Wedding Date (for countdown timer)
  wedding: {
    date: "2027-06-19T15:00:00", // ISO format date/time
    location: "Belleville, NJ",
  },

  // Homepage
  homepage: {
    title: "Welcome to Our Wedding Website!",
    subtitle: "We're so excited to share our special day with you. Capture and share your favorite moments from our wedding here!",
    ctaButton: "Upload Photos",
    backgroundImage: "/_DS21059.jpeg",
    showCountdown: true,
  },

  // Our Story Section
  ourStory: {
    partner1Story: {
      name: "Kevin's Story",
      image: "/IMG_4144.jpg", // Replace with your photo
      story: `Kevin was born in Newark, NJ and was raised mostly in Belleville.
                His family consists of his father (Juan Calle), his mother (Diana Calle),
                his brother (Ryan Calle), and his sister (Camila Calle).`,
    },
    partner2Story: {
      name: "Gabriela's Story",
      image: "/gabi.jpeg", // Replace with your photo
      story: `Gabriela was born in Newark, NJ and was raised mostly in Newark. Her family consists of her father (Cesar Herrera),
          her mother (Ruth Herrera), her brothers (Cesar "Jr" Herrera and Daniel Herrera), and her sister (Adriana Herrera).`,
    },  
    howWeMet: {
      enabled: true,
      title: "How We Met",
      story: `Our families' history goes back to Ecuador, where both of our fathers grew up in Cuenca.
                Since then, they both immigrated to the United States and raised their families. It was
                through the church that our families found each other, and for as long as we can remember
                we have been in each other's lives, since elementary school.`,
    },
    proposal: {
      enabled: true,
      title: "The Proposal",
      story: `We got engaged in November of 2025, after going out for a day in New York City. Back at home, friends and
          family helped set up the proposal. After an amazing day of exploring the city and wrapping it up with dinner,
          there was one more surprise! Kevin proposed, and our families joined soon after to embrace us and celebrate the moment.
          Since then, we have been looking forward to doing life together.`,
      image: "/_DS21024_Original.jpg", // Optional proposal photo
    },
    memories: {
      intro: "A few special moments from our journey together.",
      images: [
        "/apple-farm.png",
        "/coldplay.png",
        "/graduation.png",
        "/bts.jpeg",
        "/mall.jpeg",
        "/ecua-1.jpeg",
        "/ecua-2.jpeg",
        "/ecua-3.jpeg",
        "/nyc.jpeg",
        "/train.jpeg",
        "/jhope.jpeg",
        "/jhope-2.jpeg",
      ],
    },
    milestones: [
      {
        date: "2016-12-25",
        title: "Made it official!",
        description: "We made our relationship official at Disney in Florida!",
      },
      {
        date: "2025-11-08",
        title: "Engagement",
        description: "She said yes!",
      },
      {
        date: "2026-01-13",
        title: "We graduated college!",
        description: "We were both fortunate to share our graduation on the same day!",
      },
      {
        date: "2027-06-19",
        title: "Marriage",
        description: "We hope to share this very special day with you!",
      },
    ],
    backgroundImage: "/images/homage_page_background.png",
  },

  // ============================================
  // EVENTS/RSVP PAGE
  // ============================================
  // Customize your events below
  // For Hindu weddings: See eventPresets.hindu above for common events
  // For Christian weddings: See eventPresets.christian above for common events
  // For custom weddings: Create your own event list
  events: {
    title: "Celebrate With Us",
    subtitle: "We are thrilled to have you join us for these cherished moments.",
    events: [
      {
        id: 1,
        name: "Wedding Mass",
        date: "2027-06-19",
        time: "3:00 PM",
        venue: "St. Peter's Roman Catholic Church, Belleville, NJ.",
        mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3020.967421347689!2d-74.15939902319016!3d40.78473037138279!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c255b18fcb9b8b%3A0xf757c35e25d257f7!2sSt.%20Peter's%20Roman%20Catholic%20Church!5e0!3m2!1sen!2sus!4v1790794849929!5m2!1sen!2sus",
        dressCode: "Formal", // Optional
        description: "Join us for our wedding mass and ceremony", // Optional
      },
      {
        id: 2,
        name: "Reception",
        date: "2027-06-19",
        time: "6:00 PM",
        venue: "Carlstadt, NJ",
        mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3018.518291226249!2d-74.08599782255672!3d40.83854327137484!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c2f8f0bdce229f%3A0xb2139c4ce89a991f!2sIl%20Villaggio!5e0!3m2!1sen!2sus!4v1790981825452!5m2!1sen!2sus",
        dressCode: "Formal", // Optional
        description: "Main wedding reception", // Optional
        category: "wedding", // Optional
      },
    ],
    // Google Apps Script URL for RSVP submissions (optional)
    // If not using Google Apps Script, you can set this to your own API endpoint
    rsvpApiUrl: process.env.REACT_APP_RSVP_API_URL || "",
    accommodationOptions: [
      { value: "Morning", label: "Morning (9 AM - 12 PM)" },
      { value: "Afternoon", label: "Afternoon (12 PM - 4 PM)" },
      { value: "Evening", label: "Evening (4 PM - 8 PM)" },
      { value: "Night", label: "Night (After 8 PM)" },
    ],
    backgroundImage: "/images/homage_page_background.png",
  },

  // Photo Gallery
  photoGallery: {
    title: "Our Photo Gallery",
    subtitle: "Memories captured from our special day",
    // Show uploaded photos from Google Drive
    showUploadedPhotos: true, // Set to false to hide uploaded photos
    // Static photos (always shown if provided)
    staticPhotos: [], // Array of photo URLs
    enableFiltering: true,
    enableDownload: true,
  },

  // Blessings Page
  blessings: {
    title: "Drop Us Your Blessing",
    subtitle: "Your blessings mean the world to us. Share your thoughts, prayers, and kind words as we embark on this new journey together.",
    backgroundImage: "/images/homage_page_background.png",
    showAllBlessings: true, // Show all submitted blessings
    enableSearch: true,
    enableLikes: false, // Optional: enable like/react functionality
  },

  // Upload Photos Page
  uploadPhotos: {
    title: "Upload Your Photos",
    subtitle: "Share your favorite moments from our special day!",
    backgroundImage: "/images/homage_page_background.png",
    enableCaptions: true, // Allow users to add captions
    maxFileSize: 10, // MB
    allowedTypes: ["image/jpeg", "image/png", "image/webp"],
  },

  // Wedding Party
  weddingParty: {
    title: "Our Wedding Party",
    subtitle: "Meet the amazing people standing with us",
    bridesmaids: [
      {
        name: "Adriana Herrera",
        role: "Maid of Honor",
        image: "/nana.jpeg", // Replace with actual photo
        bio: `Adriana, or Nana, is Gabi's little sister, with a two-year
              age gap between them. Over the years, they have bonded over many
              things, from dolls to One Direction to their careers.
              Having grown up side by side, they have shared countless memories,
              laughs, and milestones, making their sisterhood a sweet, constant
              reminder that no matter where life takes them, they'll always have
              each other.
        `,
      },
      {
        name: "Camila Calle",
        role: "Bridesmaid",
        image: "/cami.jpeg",
        bio: `Camila is Kevin's youngest sibling and like a second little sister to Gabi.
        Being that the Herreras and Calles grew up together in the church, Gabi's seen Cami grow up
        from the little girl in heels to now a college student. Gabi not only is proud to see the bright,
        independent young woman she is today, but she also looks forward to calling Camila her sister-in-law,
        even though Camila never needed that title to be considered like a little sister to Gabi.
        `,
      },
      {
        name: "Sarah Al Zahiri",
        role: "Bridesmaid",
        image: "/sarah.jpeg",
        bio: `Sarah is Gabi's college friend, having met through Kevin.
              The first day they met, Sarah asked Gabi if she wanted a kebab and proceeded to
              open her backpack to offer her one. That day is ingrained in Gabi's head as one of the
              funniest and most memorable encounters she's ever had. Their friendship is a classic
              case of the 'extrovert adopts introvert', with Sarah making spontaneous plans and
              Gabi always happy to tag along.
        `,
      },
      {
        name: "Bowie Lee",
        role: "Bridesmaid",
        image: "/bowie.jpeg",
        bio: `Bowie is Gabi's college friend, having met through Kevin and Sarah. They first met when
        Gabi joined Kevin's college friend group at a Chili's near MSU, and they have been friends since.
        It didn't take long for Sarah, Bowie, and Gabi to become their own little trio, especially since their
        significant others were also close friends. Whether it is a girls' hangout or triple date, there is
        never a shortage of laughter (and food) when they're together.
        `,
      },
      {
        name: "Karizma Antigua",
        role: "Bridesmaid",
        image: "/karizma.jpeg",
        bio: `Karizma and Gabi met as co-workers in 2022, shared classrooms for three years, and then became friends.
        Ironically enough, they're both pretty introverted people, so it's not unusual for them to go a while without
        talking, only to then pick up right where they left off as if no time has passed.
        `,
      },
      {
        name: "Jennifer Arroyo",
        role: "Bridesmaid",
        image: "/jenny.jpg",
        bio: `Jennifer, or Jenny, has been a part of Gabi's life for a while now, growing
        up alongside her and Nana. Her dad was Gabi's first soccer coach, while Jenny was
        Nana's first soccer teammate. Watching both Jenny and Nana grow up and achieve
        big milestones together has been bittersweet, making it so much more special to
        have them both at Gabi's side on the big day.
        `,
      },
    ],
    groomsmen: [
      {
        name: "Ryan Santiago Calle",
        role: "Best Man",
        image: "/santi.jpg", // Replace with actual photo
        bio: `Ryan, or Santi as we affectionately call him,
              is five years younger than Kevin. Growing up,
              they always played soccer and music together and
              even shared a room for a long time. While
              there have been some downs, their brotherhood has transcended
              anything life threw at them, and no matter what happens,
              they know they can rely on and support one another.
              Kevin is very proud of him, as he has the goal of becoming a surgeon,
              and if there is anyone smart, driven, and goal-oriented
              enough to achieve these big dreams, Kevin knows it is Santi.
        `,
      },
      {
        name: "Emilio Calle",
        role: "Groomsman",
        image: "/emilio.PNG",
        bio: `Emilio is technically Kevin's father's cousin, but Kevin has
        always considered Emilio more than a cousin, more like a brother.
        Although he used to cry for his mom to pick him up from sleepovers, he has
        grown up to become a bright, compassionate, and dependable person. Even
        though Emilio is younger than Kevin, together with Santi, Kevin, and the occasional
        cameo from Alan, they have shared many memories.
        `,
      },
      {
        name: "Erick Garcia",
        role: "Groomsman",
        image: "/erick.jpeg",
        bio: `If it were up to Erick, he would be the one wearing the wedding dress (just
        kidding, Erick). One of the earliest memories Kevin has of Erick is
        at his father's funeral, where Erick's mom asked Kevin to please look
        after Erick. Although they did not get along at first, today Erick and
        Kevin motivate each other to become better and stronger, and hold each
        other accountable. Erick aspires to become a lawyer, and after
        seeing the growth of the person Erick has become, Kevin knows
        that he can do it.
        `,
      },
      {
        name: "Cristian Perez",
        role: "Groomsman",
        image: "/Criss.jpeg",
        bio: `Kevin did not really think he would make many friends at college
        and did not really connect with anyone until his second-to-last year.
        Eventually, Criss (by some weird coincidence) ended up taking most classes
        with Kevin because they were both Computer Science majors. They initially
        bonded over their love of random trivia and food, but by another weird
        coincidence, they also ended up on the same team at IBM. Kevin appreciates
        the friendship and the memories and milestones they have shared together, and
        he is looking forward to sharing many more.
        `,
      },
      {
        name: "Norke Pakhrin",
        role: "Groomsman",
        image: "/norke.jpeg",
        bio: `Norke was introduced to Kevin by Cristian, but the first time they really
        hung out was over some soul food. There must have been something in that
        soul food, because ever since, Norke and Kevin have shared a great friendship,
        both one-on-one and within the MSU Computer Science friend group. There are many
        things Kevin can say about Norke, but the first thing that comes to mind
        is how great it is to have conversations with him about
        anything, both serious and unserious.
        `,
      },
      {
        name: "Logisan Lorance",
        role: "Groomsman",
        image: "/logi.jpeg",
        bio: `Logisan, or Logi, has been one of Kevin's closest friends since 7th grade at
        St. Benedict's Prep.
        Although life after graduating was crazy, their friendship has stood the test
        of time. Even though they do not speak on a day-to-day basis, every time they
        get together, they pick right back up from their time at St. Benedict's.
        Logi has always been someone Kevin can pick up the phone and talk to about
        anything going on in their lives, and most recently, Kevin has been carrying Logi
        as his scramble partner in golf ;)
        `,
      },
    ],
  },

  // Registry/Gifts
  registry: {
    title: "Wedding Registry",
    subtitle: "Your presence is the greatest gift, but if you'd like to honor us with something special...",
    enableGiftTracking: true, // Enable gift reservation system
    registries: [
      {
        name: "Amazon",
        url: "https://www.amazon.com/wedding/guest-view/3ISTPJ8D94NWC",
        description: "Our Amazon registry",
      },
      //{
      //  name: "Target",
      //  url: "https://www.target.com/wedding-registry",
      //  description: "Our Target registry",
      //},
    ],
    cashFunds: [
      {
        name: "The Newlywed Fund",
        description: "Help us create unforgettable memories",
        url: "https://www.zola.com/registry/kevinandgabriela2027",
      },
    ],
    thankYouMessage: "Thank you for your generous gifts!",
  },

  // Travel & Accommodation
  travel: {
    title: "Travel & Accommodation",
    subtitle: "Everything you need to know about getting here and staying here",
    // Coordinates for weather forecast (optional)
    // Get coordinates from: https://www.latlong.net/
    coordinates: {
      lat: null, // e.g., 40.7128 for New York
      lon: null, // e.g., -74.0060 for New York
    },
    hotels: [
      {
        name: "Hotel Name",
        address: "123 Main St, City, State",
        phone: "+1 (555) 123-4567",
        website: "https://example.com/hotel",
        description: "Beautiful hotel near the venue",
        distance: "0.5 miles from venue",
        bookingCode: "WEDDING2025", // Optional booking code
      },
    ],
    transportation: {
      airport: {
        name: "City International Airport",
        code: "XYZ",
        distance: "20 miles",
        directions: "Take Highway 101 North, exit at Main Street",
      },
      parking: "Free parking available at the venue",
      shuttle: "Shuttle service available from hotel (details TBD)",
    },
    localAttractions: [
      {
        name: "Local Attraction",
        description: "Great place to visit",
        website: "https://example.com/attraction",
      },
    ],
    maps: {
      venue: "https://www.google.com/maps/embed?pb=YOUR_VENUE_MAP",
      hotels: "https://www.google.com/maps/embed?pb=YOUR_HOTELS_MAP",
    },
  },

  // FAQ
  faq: {
    title: "Frequently Asked Questions",
    subtitle: "Everything you need to know",
    questions: [
      {
        title: "What should I wear?",
        content: "Formal attire is requested. Please avoid white and blue.",
      },
      {
        title: "Can I bring a plus one?",
        content: "Your plus ones are included in the RSVP section of this website. Simply check off which plus ones you want to bring, if you have the option.",
      },
      {
        title: "Will there be parking?",
        content: "Yes, free parking is available at the venue.",
      },
      {
        title: "What time should I arrive?",
        content: "Please arrive 15-30 minutes before the ceremony begins.",
      },
      {
        title: "Are children welcome?",
        content: "While we love your little ones, this will be an adults-only celebration.",
      },
      {
        title: "What about dietary restrictions?",
        content: "Please let us know of any dietary restrictions or allergies in the RSVP form so we can accommodate you.",
      },
    ],
  },

  // Timeline
  timeline: {
    title: "Our Journey",
    subtitle: "Milestones in our relationship",
    showPlanningTimeline: true, // Show wedding planning milestones
    items: [
      //{
      //  date: "2020-01-15",
      //  title: "First Date",
      //  description: "Our first date at the coffee shop downtown",
      //  image: "/images/photo1.svg", // Optional
      //  type: "relationship", // "relationship" or "planning"
      //},
      {
        date: "2016-12-25",
        title: "Official",
        description: "We made it official!",
        type: "relationship",
      },
      {
        date: "2025-11-08",
        title: "Engagement",
        description: "She said yes! We're getting married!",
        image: "_DS21024_Original.jpg",  // Optional
        type: "relationship",
      },
    ],
    // Wedding Planning Timeline
    planningItems: [
      {
        date: "2026-02-01",
        title: "Started Planning",
        description: "Began our wedding planning journey",
        type: "planning",
      },
      {
        date: "2026-04-28",
        title: "Venue Booked",
        description: "Found and booked our dream venue",
        type: "planning",
      },
      {
        date: "2026-05-12",
        title: "Vendors Selected",
        description: "Photographer, caterer, and florist confirmed",
        type: "planning",
      },
      {
        date: "2026-10-20",
        title: "Invitations Sent",
        description: "Save the dates and invitations sent to all guests",
        type: "planning",
      },
    ],
  },

  // Footer
  footer: {
    tagline: "True love is the greatest adventure. Thank you for being a part of our journey!",
    contactEmail: "kcalle012@gmail.com", // Optional
    socialMedia: {
      instagram: "https://instagram.com/_kevincalle", // Optional
      // facebook: "https://facebook.com/yourpage", // Optional
    },
  },

  // Navigation
  navigation: {
    blessingsLabel: "Blessings",
    ourStoryLabel: "Our Story",
    eventsLabel: "Events",
    galleryLabel: "Gallery",
    uploadLabel: "Upload",
    partyLabel: "Wedding Party",
    registryLabel: "Registry",
    travelLabel: "Travel",
    faqLabel: "FAQ",
    timelineLabel: "Timeline",
  },

  // App Metadata
  app: {
    name: "Wedding Invite",
    shortName: "Wedding",
    description: "A beautiful wedding website to share your special day",
  },
};

export default siteConfig;
