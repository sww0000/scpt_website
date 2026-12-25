// Everything organisers need to change lives here. Anything left as null shows as "To be announced".
window.SCPT = {
  registerUrl: 'https://forms.gle/G3FxTgBcbCebUuhD8',   // the sign-up form; null shows "Opens soon"
  contactEmail: null,           // shown in the footer and under the sponsors
  venue: null,                  // building or address

  // Event details
  prizes: '$10K+ in cash',
  format: 'Two-day No-Limit Hold’em',
  entry: 'Free, with hotel and travel covered',
  eligibility: 'US college students',
  deadline: '2027-02-07T23:59:00-08:00',

  intro: 'cards',               // opening film: 'cards', or the unused 'chipset', 'weave' and 'spin'

  // Put vector logos in assets/sponsors/ and set logo to the file. Until then the name stands in.
  // Tiles are cream, for logos in their normal colours. Add dark: true for a white logo that needs a dark tile.
  // { tier: 'gold', name: 'Sponsor', logo: 'assets/sponsors/file.svg', url: 'https://…' }
  sponsors: [
    { tier: 'gold', name: 'Citadel', logo: null },
    { tier: 'gold', name: 'Jane Street', logo: null },
    { tier: 'gold', name: 'Jump Trading', logo: null },
    { tier: 'gold', name: 'Hudson River Trading', logo: null },
    { tier: 'silver', name: 'GTS', logo: null },
    { tier: 'silver', name: 'Optiver', logo: null },
    { tier: 'silver', name: 'Flow Traders', logo: null },
    { tier: 'bronze', name: 'Susquehanna', logo: null }
  ],

  // Optional. The organiser section on the About page appears once this has entries.
  // { name: 'Full name', role: 'Tournament director' }
  team: []
};
