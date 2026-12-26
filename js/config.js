// Everything organisers need to change lives here. Anything left as null shows as "To be announced".
window.SCPT = {
  registerUrl: 'https://forms.gle/G3FxTgBcbCebUuhD8',   // the sign-up form; null shows "Opens soon"
  contactEmail: null,           // shown in the footer and under the sponsors
  venue: null,                  // building or address

  // Event details
  prizes: '$10K+ in cash',
  format: 'Two-day No-Limit Hold’em',
  entry: 'Free, hotel covered and travel reimbursed',
  eligibility: 'US college students',
  deadline: '2027-02-07T23:59:00-08:00',

  intro: 'cards',               // opening film: 'cards', or the unused 'chipset', 'weave' and 'spin'

  // Use the logo files the sponsors supplied, in assets/sponsors/. Without a logo the name stands in.
  // Cards are pale and tinted by tier. Add blend: true if the logo file has a solid white background, so no white box
  // shows, or dark: true for a white logo that needs a dark card.
  // size is the logo's share of the card's width. Wide, light logos need more and solid blocks less, so that all of them
  // look the same size. nudge: [right, down], in percent of the logo, centers one that a ® or a long letter pulls aside.
  // With a url, the logo zooms on hover and links to the sponsor's site in a new tab.
  // { tier: 'gold', name: 'Sponsor', logo: 'assets/sponsors/file.png', url: 'https://…' }
  sponsors: [
    { tier: 'gold', name: 'Citadel and Citadel Securities', logo: 'assets/sponsors/citadel.png', size: 0.62, url: 'https://www.citadel.com/' },
    { tier: 'gold', name: 'Jane Street', logo: 'assets/sponsors/jane-street.png', size: 0.54, nudge: [2.5, 0], url: 'https://www.janestreet.com/' },
    { tier: 'gold', name: 'Jump Trading', logo: 'assets/sponsors/jump-trading.png', size: 0.46, url: 'https://www.jumptrading.com/', blend: true },
    { tier: 'gold', name: 'Hudson River Trading', logo: 'assets/sponsors/hudson-river-trading.png', size: 0.36, url: 'https://www.hudsonrivertrading.com/' },
    { tier: 'silver', name: 'GTS', logo: 'assets/sponsors/gts.png', size: 0.62, nudge: [1.5, -7], url: 'https://gtsx.com/', blend: true },
    { tier: 'silver', name: 'Optiver', logo: 'assets/sponsors/optiver.png', size: 0.62, nudge: [0, 10], url: 'https://www.optiver.com/' },
    { tier: 'bronze', name: 'Flow Traders', logo: 'assets/sponsors/flow-traders.png', size: 0.66, url: 'https://www.flowtraders.com/' },
    { tier: 'bronze', name: 'Susquehanna', logo: 'assets/sponsors/susquehanna.png', size: 0.78, url: 'https://sig.com/' }
  ],

  // Optional. The organiser section on the About page appears once this has entries.
  // { name: 'Full name', role: 'Tournament director' }
  team: []
};
