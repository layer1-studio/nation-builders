Nation Builders — Powered by People
Single-page website (2026 redesign)

FOLDER CONTENTS
---------------
index.html        → the whole website: every section lives on this one page
css/styles.css    → all styling and animations
js/content.js     → EDIT THIS to update content and switches (see below)
js/main.js        → page behaviour: scroll navigation, section highlight,
                    animations, FAQ, carousels, registration form
assets/           → images (assets/2026/ holds the photos from the 2026 design)

SWITCHES (js/content.js)
------------------------
showWinners    false → shows "Winners will be announced in February 2027"
               true  → shows the winners list with the year dropdown
showPanelists  "Meet the Panelists" carousel (hidden for now)
showPartners   "Our Partners" logo carousel (hidden for now)
videoUrl       Nation Builders video: Google Drive link (shared "Anyone with
               the link"), YouTube link, or a video file in this folder.

To see the hidden sections without publishing them, add ?preview=1 to the
address, e.g. https://<site>/?preview=1

Winners, panelists and partner logos are edited in the WINNERS, PANELISTS and
PARTNERS lists in js/content.js.

REGISTRATION FORM / LEADS
-------------------------
Submissions are sent through FormSubmit (formsubmit.co) and arrive by email at
lk_support@greatplacetowork.com, the same destination as the previous site.
Change formEndpoint in js/content.js to redirect them.

HOW TO OPEN
-----------
Double-click index.html, or serve the folder with any static web server.
