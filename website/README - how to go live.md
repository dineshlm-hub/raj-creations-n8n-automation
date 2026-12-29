# rajcreation.info: How to go live

## What's in this folder
| File / folder | What it is |
|---|---|
| `rajcreation.info - upload to public_html.zip` | The finished website. Upload this. |
| `Website Rates (for Google Sheet).xlsx` | The master price list: 158 items (Dec 2026 list added: its rates + ₹3), only those with a photo, priced from the RC & RT merged list of 29 Oct 2026, plus the hidden carton row. The rate is the wholesale (carton) price; the other levels add their % to it. Review it, then import it into Google Sheets. |
| `public/` | The same website, unzipped (used for previewing). |
| `src/`, `build/` | The source files and build script. Needed only when the site changes. |

**Secret rate-list link:** `https://rajcreation.info/p/rl-7qk4x9m2/`

The WhatsApp bot will send this link to customers. Anyone who opens it once also sees prices and the "Add" buttons on the catalogue pages.

---

## Step 1: Review the price list
Open **Website Rates (for Google Sheet).xlsx**. It replaces the earlier "Item code check" file.
- **Yellow rows:** read the Note column and fix anything that's wrong.
- **29 Oct 2026:** only items with a photo are on the site. Photo items with no rate on the merged list (1127) shows "Price on request"; TESLA-710, 986, 991, 36 PC NYLON RUBBER, 1126, RC-253, RC-511 and RC-265 got rates from Raj on 29 Oct. RC 307 and RC 271 are not on the merged list, so they are off the site.
- **To hide an item:** set **Show** to `N`.
- **Catalogue item** links a price to its photo. Type the code exactly as it's printed on the catalogue photo.

## Step 2: Put the price list in Google Sheets
1. Upload the xlsx to Google Drive, right-click it and choose **Open with → Google Sheets**. Then use **File → Save as Google Sheets**. The yellow and red colours are kept. Keep the tab name **Rates** and keep the column headings unchanged. You can do this before reviewing and fix the rows later in the Google Sheet itself.
2. In Google Sheets: **File → Share → Publish to web**. Choose the sheet **Rates** and the format **Comma-separated values (.csv)**, then click **Publish**.
3. Copy the link it shows and send it to me. I'll connect it and rebuild the zip.

From then on, Mahek edits prices in this Google Sheet and the website updates within about 5 minutes.

## Step 3: Upload to MilesWeb
1. Log in to the MilesWeb **cPanel** for rajcreation.info and open **File Manager → public_html**.
2. Click **Upload** and choose `rajcreation.info - upload to public_html.zip`.
3. Back in public_html, right-click the zip → **Extract** into `public_html`, then delete the zip.
4. Check that `.htaccess` is there. It's a hidden file, so use **Settings → Show Hidden Files** to see it.
5. Turn on HTTPS: in cPanel, open **SSL/TLS Status** → **Run AutoSSL**. This can take a few minutes after the domain starts pointing to MilesWeb.

## Step 4: Test it
- Open https://rajcreation.info on your phone. Search `D01`, `432` and `tesla 712`, and open an item.
- Open the secret rate-list link, add a few packets, and press **Send order on WhatsApp**. WhatsApp should open with the order typed out.

## Step 5: Switch the WhatsApp bot to website links
The bot is already updated:
- **Website orders are live.** A `🛒 NEW ORDER` message is saved to the leads sheet. The customer gets a thank-you in their language, and Mahek gets an alert with the total and the items.
- **Website links are ready but switched off.** The bot still sends the PDFs for now.

Once rajcreation.info opens in the browser:
1. In n8n, open **Raj Creations - WhatsApp Lead Funnel v2** → node **Build Context**.
2. Near the top, change `const SITE_LIVE = false;` to `const SITE_LIVE = true;`.
3. Save, then **Publish**. Or just ask me to do it.

From then on:
- The catalogue is sent as 3 category links.
- The rate list is sent as the secret link.
- Big-order customers also get the rate-list link.
- Every link opens the site in the customer's language (`?lang=hi`, `ta`, `te` or `en`).

## Languages
The site works in English, हिंदी, தமிழ் and తెలుగு. Customers switch with the 🌐 picker at the top. Links from the bot open in the language the customer chose in WhatsApp.

Item codes stay as printed. Item notes like "4 colour range available" are translated. The order message sent to WhatsApp stays in English so the bot can read it.

---

## Changing things later
| Change | What to do |
|---|---|
| Prices, packets, hide/show an item | Edit the Google Sheet. Nothing else needed. |
| New catalogue PDF pages | Update `build/catalogue_pages.py`, run `python build.py --images`, then upload the new zip. |
| Logo | The master logo is `src/brand/raj-creations-logo.png` (cream on black, Dec 2026). The build makes every version from it: the header mark and the PDF-receipt logo in dark ink, the app icons and browser-tab icon in cream on black, and it paints the new logo over the old one on every catalogue page picture. To change the logo, replace that file and run `python build.py`. |
| Banner pictures | `website/src/images/` holds the two mood pictures used on the site: `mood-lifestyle.jpg` (home banner, cut to an arch) and `flatlay.jpg` (behind the page headers and the "Want the rate list?" banner). They were made with an image generator and show no catalogue items; every product on the site is a real catalogue photo. To change one, replace the file with the same name and run `python build.py`. |
| New item photos | Put the photos in `website/photos/` (or a `website/New items …` folder). Name each file after its item code exactly as on the rate sheet: `D-01.jpg`, `RC-610.jpg`, `430.jpeg`. More photos of one item: `D-01 (2).jpg`. Run `python build.py` and upload the new zip. Every photo on the site, folder photos and catalogue pages alike, is put in the same standard frame: 4:5 portrait, 1200 × 1500. Catalogue pages are cut down to their product photo (the page header with logo, "Catalogue" and item code is left out, since the card shows the code and colour note). Plain borders are trimmed, a photo of another shape loses at most 12 % of its long side, and any space left is filled with the photo's own background colour; identical copies are skipped; on an item that also has a catalogue page, the photo comes first. The build lists any file whose name matches no item. A photo for an item that already has a catalogue page is added to that item. Otherwise the photo becomes a new card at the end of its category. A second code in brackets, e.g. `CH-50 ( T-800).jpeg`, is fine. A photo of an item that is not on the rate sheet yet also needs a line in `NEW_ITEMS` in `build/catalogue_pages.py`. It then shows "Price on request" until the item gets a row on the Google Sheet, with the same code and category. |
| Phone app and offline use | Built automatically: `manifest.webmanifest` (and `p/<token>/app.webmanifest`, so an app installed from the rate list opens on the rate list), app icons from the RC logo, and `sw.js`. Offline, pages, data and prices come from the last saved copy, with a notice that prices may have changed. The installed app saves every catalogue photo once (about 11 MB); a website visitor keeps only what they opened. `sw.js` never contains the secret rate-list link. Change the app name in `render_app_icons()` in `build/build.py`. |
| Android app on Google Play | Package `info.rajcreation.twa`, made with PWABuilder from the website. `src/.well-known/assetlinks.json` holds the app's certificate fingerprint(s), so the app opens full screen. After uploading to Google Play, add the fingerprint from Play Console → App integrity → App signing key certificate (SHA-256) to `sha256_cert_fingerprints`, rebuild and upload. Keep the signing key (`signing.keystore` + passwords) safe, outside this repository. |
| New secret link (e.g. it got shared too widely) | Change `PRICE_TOKEN` in `build/config.py`, rebuild, upload, and update the link in the bot. |
| 8-packets-per-item rule for orders under ₹12,000 | Edit `ITEM_MIN` in `build/config.py` (`below` = order value, `packets` = minimum per item), rebuild, upload. The website blocks such orders; the bot only shows the note (n8n "Build Context" node, the 📌 line in each language's rate-link text). |
| Business types (increase, minimum order), carton sizes, ₹400 carton fee, GST % | Edit `BUSINESS_TYPES`, `CARTON`, `GST_PCT` in `build/config.py`, rebuild, upload. The bot texts (minimums in the list and messages) live in the n8n "Build Context" node. |
