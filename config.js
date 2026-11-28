/**
 * ============================================================================
 * DIGITAL WEDDING INVITATION (KANKOTRI) — SINGLE CONFIGURATION FILE
 * ============================================================================
 * Customized from the Gujarati Kankotri for Chi. Harsh & Chi. Prapti.
 * Edit this file to adjust any names, dates, times, venues, or map links.
 */

window.INVITE_CONFIG = {
  // Couple & Families (from Gujarati Kankotri)
  couple: {
    groomFirst: "Harsh",
    groomFull: "Chi. Harsh",
    groomParents: "Beloved son of Smt. Sonalben & Shri Vijaykumar Devendrabhai Contractor",
    groomOrigin: "Native of Thasra (Dakor), presently residing in Ahmedabad",
    brideFirst: "Prapti",
    brideFull: "Chi. Prapti",
    brideParents: "Beloved daughter of Smt. Shripaben & Shri Dipenkumar Ashokbhai Parekh",
    brideOrigin: "Residing in Ahmedabad",
    monogramText: "H & P",
    monogramImage: "assets/monogram.png",
    weddingDates: "Friday, 12th February 2027",
    samvatDate: "Vikram Samvat 2083 · Maha Sud 6",
    venue: "Ahmedabad",
    city: "Ahmedabad, Gujarat",
    hashtag: "#HarshKiPrapti",
  },

  // Cover & Intro Copy (Translated from Gujarati Kankotri)
  cover: {
    subtitle: "Shubh Vivah · Royal Wedding Invitation",
    tapPrompt: "Tap to Open",
  },

  intro: {
    blessingLine:
      "By the boundless grace of the Almighty, and with the blessings of our parents, elders, and the warm wishes of all our loved ones,",
    invitationLine:
      "We cordially invite you (and your family) to grace this auspicious occasion with your presence and shower your heartfelt blessings upon the newlyweds.",
    swipeHint: "Swipe up to begin",
  },

  // Closing & Final Actions Copy
  closing: {
    message: "We look forward to celebrating with you & your entire family",
    defaultFamilyName: "Contractor & Parekh Families",
    image: "assets/scene-closing.webp",
    theme: "dark",
    petalsColor: "gold",
  },

  // Background Music
  music: {
    src: "assets/music.mp3",
    loop: true,
    volume: 0.45,
  },

  // Personalized Guest Groups
  // URL format: /?g=all&name=Contractor%20Family
  // Missing parameters default to `defaultGroup` ("reception")
  defaultGroup: "reception",
  groups: {
    all: {
      label: "All Ceremonies",
      events: ["haldi", "sangeet", "baraat", "pheras", "reception"],
    },
    vivah: {
      label: "Wedding Day (Pithi, Jaan & Hast Melap)",
      events: ["haldi", "baraat", "pheras"],
    },
    sangeet: {
      label: "Sangeet & Reception",
      events: ["sangeet", "reception"],
    },
    reception: {
      label: "Reception Only",
      events: ["reception"],
    },
  },

  // Events (Exact Gujarati Kankotri Timings + Ceremonies)
  events: {
    haldi: {
      id: "haldi",
      eyebrow: "Pithi (Haldi) Ceremony",
      title: "Rangi Saari",
      tagline: "An auspicious morning of turmeric, marigold & joyous blessings",
      dayDate: "Friday, 12th February 2027",
      time: "8:30 AM onwards",
      extraNote: "Dress Code: Shades of Yellow & Pink",
      venueName: "Ahmedabad Venue (Update Address)",
      venueAddress: "Ahmedabad, Gujarat",
      mapsUrl: "https://maps.google.com/?q=Ahmedabad+Gujarat",
      calendarStart: "2027-02-12T08:30:00+05:30",
      calendarEnd: "2027-02-12T11:30:00+05:30",
      image: "assets/scene-haldi.webp",
      theme: "light",
      accentColor: "#b84a5a",
      petalsColor: "marigold",
    },
    sangeet: {
      id: "sangeet",
      eyebrow: "Ring Ceremony & Sangeet",
      title: "Desi Bling",
      tagline: "An evening of music, dance & endless sparkle",
      dayDate: "Thursday, 11th February 2027",
      time: "7:00 PM onwards",
      extraNote: "Followed by After Party",
      venueName: "Ahmedabad Venue (Update Address)",
      venueAddress: "Ahmedabad, Gujarat",
      mapsUrl: "https://maps.google.com/?q=Ahmedabad+Gujarat",
      calendarStart: "2027-02-11T19:00:00+05:30",
      calendarEnd: "2027-02-12T00:30:00+05:30",
      image: "assets/scene-sangeet.webp",
      theme: "dark",
      accentColor: "#e6c16d",
      petalsColor: "gold",
    },
    baraat: {
      id: "baraat",
      eyebrow: "Jaan Prasthan (Baraat)",
      title: "Shahi Jaan Prasthan",
      tagline: "Royal procession with dhol beats, dancing & celebrations",
      dayDate: "Friday, 12th February 2027",
      time: "2:00 PM onwards",
      extraNote: "Traditional Royal Attire",
      venueName: "Ahmedabad Venue (Update Address)",
      venueAddress: "Ahmedabad, Gujarat",
      mapsUrl: "https://maps.google.com/?q=Ahmedabad+Gujarat",
      calendarStart: "2027-02-12T14:00:00+05:30",
      calendarEnd: "2027-02-12T16:30:00+05:30",
      image: "assets/scene-baraat.webp",
      theme: "light",
      accentColor: "#7c2323",
      petalsColor: "rose",
    },
    pheras: {
      id: "pheras",
      eyebrow: "Hast Melap & Pheras",
      title: "Forever Begins",
      tagline: "Sacred vows beneath the mandap as two hearts unite",
      dayDate: "Friday, 12th February 2027",
      time: "6:00 PM — Shubh Muhurat",
      extraNote: "Vikram Samvat 2083 · Maha Sud 6",
      venueName: "Ahmedabad Venue (Update Address)",
      venueAddress: "Ahmedabad, Gujarat",
      mapsUrl: "https://maps.google.com/?q=Ahmedabad+Gujarat",
      calendarStart: "2027-02-12T18:00:00+05:30",
      calendarEnd: "2027-02-12T20:00:00+05:30",
      image: "assets/scene-pheras.webp",
      theme: "light",
      accentColor: "#8f1d2c",
      petalsColor: "rose",
    },
    reception: {
      id: "reception",
      eyebrow: "Grand Wedding Reception",
      title: "Under the Stars",
      tagline: "A timeless evening of dinner, blessings & celebration",
      dayDate: "Friday, 12th February 2027",
      time: "8:00 PM onwards",
      extraNote: "Dinner & Blessings for the Newlyweds",
      venueName: "Ahmedabad Venue (Update Address)",
      venueAddress: "Ahmedabad, Gujarat",
      mapsUrl: "https://maps.google.com/?q=Ahmedabad+Gujarat",
      calendarStart: "2027-02-12T20:00:00+05:30",
      calendarEnd: "2027-02-12T23:30:00+05:30",
      image: "assets/scene-reception.webp",
      theme: "dark",
      accentColor: "#e6c16d",
      petalsColor: "gold",
    },
  },

  // Family Contacts
  rsvp: {
    whatsappNumber: "+919876543210",
    maxGuests: 10,
    contacts: [
      { name: "Shri Vijaykumar Contractor", role: "Groom's Father", phone: "+91 98765 43210" },
      { name: "Shri Dipenkumar Parekh", role: "Bride's Father", phone: "+91 98765 43211" },
    ],
  },

  // Intro Scene Asset & Theme
  introScene: {
    image: "assets/scene-intro.webp",
    theme: "dark",
    petalsColor: "gold",
  },
};
