/* ============================================================
   MASTERCLASS SETTINGS: the only file you need to edit.
   ============================================================ */
window.MC = {
  /* 1. PAYSTACK. Paste your PUBLIC key (starts with pk_live_ or pk_test_).
        Never paste your secret key (sk_...) anywhere on this site. */
  paystackPublicKey: "pk_live_ced0a82e95e51f80353aff57558395c9d79debff",

  /* 2. SEATS. Change these two numbers as tickets sell. */
  seatsTotal: 100,
  seatsLeft: 100,
  showDiamond: false,   /* true brings back the Diamond ticket with private coaching */
  diamondTotal: 10,
  diamondLeft: 10,

  /* 3. LINKS */
  whatsappGroupLink: "https://chat.whatsapp.com/IqrvjqsYsdlHXIKCqqSSvd",
  supportWhatsApp: "233538860811",          /* digits only, with country code */
  supportEmail: "admin@glorianorvor.com",

  /* 4. NAIRA. Nigerians see naira prices. Paystack Ghana accounts usually
        cannot charge in naira, so by default Nigerians are charged in USD.
        Set chargeInNaira to true only if NGN is enabled on your Paystack. */
  nairaPerDollar: 1360,
  chargeInNaira: false,

  /* 4b. FREE TOOLKIT POPUP (Kit form). Turn off with leadPopup: false. */
  /* The quiz popup shows on every visit. It rests for leadRestHours after someone finishes the quiz or buys.
     A new leadCampaign name for the next launch makes it show to everyone again at once. */
  leadCampaign: "jan2027quiz", leadRestHours: 24,
  leadPopup: true, leadDelaySeconds: 3, notifyEmail: "",
  kitFormId: "10255533", kitBuyersFormId: "10256354",
  /* Relay that adds each buyer to Kit and tags them "Masterclass buyer" (Cloudflare Worker) */
  buyerRelayUrl: "https://patient-mud-398a.glorianorvor4.workers.dev",

  /* 4b2. ACADEMY COURSE. Golden buyers are added to courses.glorianorvor.com by themselves.
         The academy needs a payment of at least the course price (GHS 980), so never sell Golden for less. */
  courseSlug: "linkedin-visibility-course",
  courseUnlockUrl: "https://hvuksdrxruvstvbgtyxe.supabase.co/functions/v1/checkout-complete",
  courseStartUrl: "https://courses.glorianorvor.com/start",

  /* 4c. DISCOUNT CODES. Only a hash is stored here. Ask Claude to make new codes. */
  discounts: [],

  /* Google Meet link shown after payment and added to calendar events */
  meetLink: "https://meet.google.com/qjq-dggd-bht",

  /* 5. EVENT */
  eventStartUTC: "2027-01-30T17:00:00Z",
  eventEndUTC: "2027-01-30T18:00:00Z",

  /* 6. PRICE PHASES (all times GMT). The page switches by itself.
        ghs and usd are the charge amounts per ticket. */
  phases: [
    { name: "Early bird", from: "2026-12-24T00:00:00Z", to: "2027-01-07T00:00:00Z",
      ghs: { basic: 297, golden: 1100, diamond: 2300 }, usd: { basic: 30, golden: 110, diamond: 230 } },
    { name: "Standard", from: "2027-01-07T00:00:00Z", to: "2027-01-21T00:00:00Z",
      ghs: { basic: 497, golden: 1300, diamond: 2600 }, usd: { basic: 50, golden: 130, diamond: 260 } },
    { name: "Final call", from: "2027-01-21T00:00:00Z", to: "2027-01-30T00:00:00Z",
      ghs: { basic: 980, golden: 1500, diamond: 3000 }, usd: { basic: 98, golden: 150, diamond: 300 } }
  ]
};
