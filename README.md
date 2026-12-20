# ZSS Consultants Private Limited – Website

Static website (HTML / CSS / JS) for ZSS Consultants Private Limited, Lucknow –
Home Loans (all types), Personal, Business, MSME, Car & Education Loans from 250+ banks & NBFCs.

## Run locally

```
python -m http.server 5500
```

Then open http://localhost:5500

## Structure

- `index.html` and other `*.html` – pages
- `css/style.css` – all styles
- `js/layout.js` – shared header, footer, sidebar and company details (phone, WhatsApp, address, Udyam, GST)
- `js/main.js` – slider, bank logos, EMI calculator, forms (sent to WhatsApp), gallery lightbox, FAQ
- `img/gallery/` – optimised photos and video used on the site
- `js/cloud.js` – saves form enquiries to Firestore and loads details/photos set in the admin panel
- `admin/` – admin panel (Firebase Auth + Firestore, photos on Cloudinary)
- `firestore.rules`, `firebase.json` – database security rules and hosting setup

## Deploy

```
firebase deploy
```

Website: https://zss-c-25b30.web.app · Admin: https://zss-c-25b30-admin.web.app
