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

// Winners by year. `profileUrl` is where the organization name links to (winner web profile page).
// `logo` is an image path, e.g. 'assets/winners/2027/company.png'.
window.WINNERS = {
  2027: Array.from({ length: 10 }, () => ({ name: 'Name of Organization', logo: '', profileUrl: '' })),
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
