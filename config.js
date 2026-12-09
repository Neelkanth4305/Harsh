/**
 * ============================================================================
 * DIGITAL WEDDING INVITATION (KANKOTRI) — SINGLE CONFIGURATION FILE
 * ============================================================================
 * Customized for Chi. Harsh & Chi. Prapti's Rajwadi Wedding Invitation.
 * Edit this file to adjust any names, dates, times, venues, or map links.
 */

window.INVITE_CONFIG = {
  // Couple
  couple: {
    groomFirst: "Harsh",
    groomFull: "Harsh",
    brideFirst: "Prapti",
    brideFull: "Prapti",
    monogramText: "H & P",
    monogramImage: "assets/monogram.png",
    weddingDates: "",
    venue: "Ahmedabad",
    city: "Ahmedabad, Gujarat",
    hashtag: "#HarshKiPrapti",
  },

  // Cover & Intro Copy
  cover: {
    subtitle: "Shubh Vivah",
    tapPrompt: "Tap to Open",
  },

  intro: {
    eyebrow: "Welcome",
    welcomeLine:
      "With warm hearts and joyful spirits, we welcome you to celebrate the wedding of",
    swipeHint: "Swipe up to explore",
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
    haldi: {
      label: "Haldi Only",
      events: ["haldi"],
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

  // Events (Haldi supports both Groom Side & Bride Side venues on one card)
  events: {
    haldi: {
      id: "haldi",
      eyebrow: "Ceremony 01",
      title: "Haldi Ceremony",
      tagline: "A splash of yellow, a touch of love, and endless blessings!",
      inviteText: "Join us to celebrate the Haldi ceremony of Harsh & Prapti.",
      dayDate: "Friday, 12th February 2027",
      time: "8:30 AM onwards",
      extraNote: "Dress Code: Shades of Yellow & Pink",
      venueName: "Ahmedabad, Gujarat",
      venueAddress: "Ahmedabad, Gujarat",
      mapsUrl: "https://maps.google.com/?q=Ahmedabad+Gujarat",
      venues: [
        {
          label: "Groom Side (Harsh)",
          venueName: "Harsh's Haldi Venue (Update Address)",
          mapsUrl: "https://maps.google.com/?q=Ahmedabad+Gujarat",
        },
        {
          label: "Bride Side (Prapti)",
          venueName: "Prapti's Haldi Venue (Update Address)",
          mapsUrl: "https://maps.google.com/?q=Ahmedabad+Gujarat",
        },
      ],
      calendarStart: "2027-02-12T08:30:00+05:30",
      calendarEnd: "2027-02-12T11:30:00+05:30",
      image: "assets/scene-haldi.webp",
      theme: "light",
      accentColor: "#b84a5a",
      petalsColor: "marigold",
    },
    sangeet: {
      id: "sangeet",
      eyebrow: "Ceremony 02",
      title: "Sangeet Ceremony",
      tagline: "Music, dance, laughter, and unforgettable memories!",
      inviteText: "Let's celebrate the joy of Harsh & Prapti's wedding with a night full of fun.",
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
      eyebrow: "Royal Procession",
      title: "Jaan Prasthan",
      tagline: "Dhol beats, royal traditions & joyful celebration!",
      inviteText: "Join the grand Baraat procession as we escort Harsh to begin the sacred wedding rituals.",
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
      eyebrow: "Ceremony 03 · Hast Melap",
      title: "Wedding Ceremony",
      tagline: "Two hearts, one soul, and a lifetime of togetherness.",
      inviteText: "Join us as Harsh & Prapti begin their beautiful journey of love and happiness.",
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
      eyebrow: "Ceremony 04",
      title: "Wedding Reception",
      tagline: "A new beginning deserves a beautiful celebration!",
      inviteText: "Come and bless the newlyweds, Harsh & Prapti, as they celebrate their love and togetherness.",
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

  // Host Names (Shown on "With Warmth From" — no phone numbers)
  rsvp: {
    whatsappNumber: "+919876543210",
    maxGuests: 10,
    contacts: [
      { side: "groom", name: "Vijay Contractor" },
      { side: "bride", name: "Dipen Parekh" },
    ],
  },

  // Intro Scene Asset & Theme (matches AI ivory-champagne center)
  introScene: {
    image: "assets/scene-intro.webp",
    theme: "light",
    petalsColor: "gold",
  },
};
