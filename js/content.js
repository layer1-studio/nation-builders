/* ══════════════════════════════════════════════════════════════
   SITE CONTENT & SWITCHES — edit this file to update the site.
   ══════════════════════════════════════════════════════════════ */

window.SITE_CONFIG = {
  // Sections that are built but kept hidden until they're ready to publish.
  // Flip to true to make a section live. To preview everything without
  // publishing, open the site with ?preview=1 at the end of the address.
  showWinners: false,   // winners list with year dropdown (from Feb 2027) — replaces the "announced in February 2027" teaser
  showPanelists: false, // "Meet the Panelists" carousel
  showPartners: false,  // "Our Partners" logo carousel

  // Nation Builders video shown in the hero. Leave empty to show the placeholder.
  // Accepts a Google Drive share link (file must be shared "Anyone with the link"),
  // a YouTube link, or a path to a video file in this folder, e.g. 'assets/video/nation-builders.mp4'.
  videoUrl: '',

  // Where registration-form leads go. Same destination as the previous site:
  // FormSubmit forwards every submission by email to this inbox.
  formEndpoint: 'https://formsubmit.co/ajax/lk_support@greatplacetowork.com',
  formFallbackEmail: 'lk_support@greatplacetowork.com',
};

// ─────────────── WINNERS & WINNER PROFILES ───────────────
// Each winner gets a profile page at profile.html?org=<slug>, linked from the
// winners list. Copy SAMPLE_PROFILE for each winner and replace the details.
//   slug     → short web-safe id used in the link, e.g. 'marriott-international'
//   logo     → image path, e.g. 'assets/winners/2027/marriott.png'
//   profile  → everything shown on the profile page (any field can be left out)
const SAMPLE_PROFILE = {
  industry: 'Industry',
  size: 'Number of employees',
  location: 'City, Sri Lanka',
  mapUrl: '',                 // Google Maps link for the location
  website: '',                // https://...
  social: { linkedin: '', facebook: '', instagram: '', x: '' },
  about: 'A short introduction to the organization: what it does, where it operates, and its scale. ' +
    'This paragraph is supplied by the organization and approved before publishing.',
  note: '',                   // optional italic note under the introduction
  highlights: [               // "Nation Building Highlights" (label → value)
    { label: 'Strongest pillar', value: 'People / Planet / Profit' },
    { label: 'Area of strength', value: 'To be confirmed' },
    { label: 'Standout contribution', value: 'To be confirmed' },
  ],
  quote: { text: 'Quote from the organization’s leadership on being recognized as a Nation Builder.', name: 'Name', title: 'Designation' },
  recognitions: [             // badge images, e.g. { image: 'assets/badges/gptw-2026.png', label: 'Great Place To Work® Certified 2026' }
    { image: '', label: 'Nation Builders: Powered by People 2027' },
    { image: 'assets/2026/gptw-logo.png', label: 'Great Place To Work® Certified' },
  ],
  gallery: ['', ''],          // two photos for "Life at <organization>"
};

window.WINNERS = {
  2027: Array.from({ length: 10 }, (_, i) => ({
    slug: 'organization-' + (i + 1),
    name: 'Name of Organization',
    logo: '',
    profile: SAMPLE_PROFILE,
  })),
};

// Panelists for the carousel (approximately 5 judges).
window.PANELISTS = Array.from({ length: 5 }, () => ({
  name: 'Name',
  designation: 'Designation',
  company: 'Company Name',
  quote: 'Quote by the panelist TBC',
  photo: '',
}));

// Partner logos for the moving carousel.
window.PARTNERS = Array.from({ length: 6 }, (_, i) => ({ name: 'Partner ' + (i + 1), logo: '', url: '' }));
