# Raj Creation poster

- `Raj Creation poster (A4 print).pdf`: for printing (A4, one page).
- `Raj Creation poster (WhatsApp, Instagram).jpg`: for sharing on WhatsApp, Instagram or Facebook.
- The QR code opens https://rajcreation.info.
- Light design (blush, rose, lavender) to match the website; `logo-dark.png` is the logo in dark plum for the light background.

## Changing it
`poster.html` is the poster. Edit the text, numbers or photos there (photos are in `tiles/`), then run:

    NODE_PATH=/opt/node22/lib/node_modules node render.js "$PWD"

This writes `poster-print.png` (2480 x 3508, print quality), `poster-share.png` (1240 x 1754) and the A4 PDF.
Save `poster-share.png` as the share JPG, then rebuild the website: its home page offers both files for download.
The prices and numbers on the poster (minimum order ₹5,000, 140+ designs, WhatsApp +91 93227 02543,
call +91 91122 96139) are copied from the website; update the poster if those change.
