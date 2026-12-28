# UNISELL 2.0 🎓

A student marketplace where university communities can buy, sell, rent, exchange and donate products. Built using HTML, CSS, and JavaScript featuring a 60-listing catalog, smart search, a step-by-step sell flow, rental booking with double-booking prevention, pickup or delivery checkout, order tracking, compare, recommendations, dark mode support, and analytics integration.

> **One Market. Unlimited Selling.**

## 🌐 Live Demo

https://nikunjmody05.github.io/UNISELL/

---

## ✨ Features

**Marketplace**
* 60 sample listings across 6 categories (Electronics, Books, Stationery, Fashion, Hostel & Furniture, Accessories)
* Buy, Rent, Exchange and Donate listing types, with product pages that adapt to the type
* Explore page with filters (Category, Type, Campus, Condition, Max Price) and sorting
* Smart Search that understands queries like "used calculator under ₹1500" (rule-based, not AI)
* Compare up to 3 listings side by side
* Similar listings, Recently viewed and Recommended for you (rule-based, from your activity)

**Accounts and selling**
* Sign up and log in with a university email (`@somaiya.edu`), enforced by a server-side database rule, with email confirmation and a Verified student badge
* Student profiles with name and course
* 6-step Sell flow with up to 3 photos per listing, saved to a real database for everyone to see (verified students only)
* Edit and unlist your own listings, enforced by row-level security
* Seller profiles and a Your Listings page
* Private chat between buyers and sellers, tied to the listing, with live updates and an unread badge
* Reviews from verified buyers, shown on listings and seller profiles (no fake reviews)
* Report listings, sellers and conversations; block people in chat
* Admin dashboard to review reports, remove listings and suspend accounts
* Optional AI search that turns plain words into filters (the AI never invents listings or prices)
* Exchange and donation requests are delivered to the seller as messages

**Buying**
* Wishlist page and shopping cart with quantity controls
* Rental booking with date picker and double-booking prevention
* Checkout with campus pickup (free) or home delivery. The live demo uses simulated payments; a Razorpay integration is built and can be switched on with one setting once API keys exist
* Order confirmation with Transaction ID
* Orders page with a status tracker (Confirmed, Preparing, Ready or Out for delivery, Completed)

**Accounts**
* Sign up and sign in with a @somaiya.edu email, email confirmation, and an editable profile
* Database security rules (Row Level Security) so users can only edit their own profile

**Experience**
* Dark / Light theme with no flash on load
* Responsive design with a mobile menu
* Scroll animations with reduced-motion support
* Accessibility: skip link, labelled landmarks, keyboard focus, screen-reader state for buttons
* SEO: page descriptions, canonical links, link previews, sitemap, custom 404 page
* How it works, Trust and Safety, and Help/FAQ pages
* Google Analytics 4 and Microsoft Clarity integration

---

## 🛠 Tech Stack

* HTML5
* CSS3
* JavaScript (ES6)
* Supabase (Postgres, Auth, Storage, row-level security)
* Local Storage for cart, wishlist, orders and bookings, behind a small data layer (`data.js`)
* Google Analytics 4
* Microsoft Clarity
* Smartlook
* Contentsquare
* GitHub Pages

---

## 📁 Project Structure

```
UNISELL/
├── index.html          Home
├── products.html       Explore
├── product.html        Listing page
├── compare.html        Compare listings
├── sell.html           Sell and edit flow
├── seller.html         Seller profile / Your listings
├── wishlist.html       Saved items
├── cart.html           Cart and checkout
├── messages.html       Chat inbox and conversations
├── orders.html         Orders and tracker
├── how-it-works.html   How it works
├── safety.html         Trust and safety
├── help.html           Help and FAQ
├── login.html          Sign in and sign up
├── account.html        Profile
├── about.html
├── contact.html
├── 404.html
├── style.css
├── app.js              Catalog, search, cart, checkout and events
├── data.js             Data layer for cart, wishlist, orders and bookings
├── auth.js             Supabase sign-up, login and profiles
├── supabase/           SQL for the database, security rules and storage
│   ├── functions/      Edge Function for AI search
│   └── razorpay-optional/  Dormant payment integration (needs a Razorpay account)
├── admin.html          Moderation dashboard (admins only)
├── auth.js             Supabase accounts
├── analytics.js        Tracking scripts
├── og.png              Link preview image
├── sitemap.xml
├── README.md
└── screenshots/
```

---

## 📊 Analytics Events

The project tracks user interactions using Google Analytics 4.

| Event             | Description                           |
| ----------------- | ------------------------------------- |
| view_item         | User opens a listing                  |
| search            | User searches the marketplace         |
| add_to_cart       | User adds a product                   |
| add_to_wishlist   | User saves a product                  |
| rent_product      | User rents a product                  |
| exchange_request  | User requests an exchange             |
| donation_request  | User requests a donated item          |
| create_listing    | User publishes a listing              |
| begin_checkout    | Checkout process started              |
| add_payment_info  | Payment method selected and valid     |
| purchase          | Order successfully completed          |
| generate_lead     | Contact form submitted                |

---

## 🔒 What Is Real and What Is Simulated

**Real**
* A Razorpay integration is implemented but **not enabled** on the live demo: order creation and signature verification run in Supabase Edge Functions, so the secret key never reaches the browser. It has been tested against a simulated Razorpay, not yet against Razorpay's real test environment
* Messages are stored in the database and visible only to the two people in the conversation; sending is rate-limited
* Cart and wishlist sync to your account, so they follow you across devices
* Orders are saved to your account, and prices are calculated on the server, not in the browser
* Rental bookings are shared across all students, and the database refuses overlapping dates
* Checkout requires a verified account
* Accounts, email confirmation, profiles, listings and listing photos live in Supabase
* Only `@somaiya.edu` emails can sign up, enforced in the database, not just the page
* Only verified students can sell, and sellers can edit or unlist only their own listings
* Text that users type is escaped before it is shown, and photo links are checked

**Sample or simulated**
* The 60 starter listings and their sellers are **sample data**
* Your theme, recently viewed items and compare list are saved in **Local Storage** on your device only
* Payments are **simulated** on the live demo. No money is processed, so do not enter real card details
* Order status advances automatically over a few minutes to demonstrate the flow

---

## 🗺 Roadmap

* Email notifications for new messages
* Enable the Razorpay integration in test mode (needs API keys), then add webhooks and refunds
* Reviews tied to completed transactions, reports and admin moderation
* AI-powered search and recommendations

---

## 🚀 Installation

Clone the repository:

```bash
git clone https://github.com/nikunjmody05/UNISELL.git
```

Open:

```bash
index.html
```

in your browser.

---

## 📷 Screenshots

### Homepage

![Homepage](screenshots/home.png)

### Dark Mode

![Dark Mode](screenshots/dark.png)

### Explore

![Explore](screenshots/shop.png)

### Rental Listing with Date Picker

![Rental listing](screenshots/rental.png)

### Sell Flow

![Sell flow](screenshots/sell.png)

### Cart & Checkout

![Cart Page](screenshots/cart.png)

### Orders Tracker

![Orders](screenshots/orders.png)

### Mobile Menu

![Mobile menu](screenshots/mobile.png)

---

## 👨‍💻 Author

Nikunj Mody

GitHub:
https://github.com/nikunjmody05

---

## 📄 License

This project was developed for educational and portfolio purposes.

---

## 🛡 Moderation and AI notes

* Reports and blocks are enforced in the database. Admins can read a conversation only through an open report about it
* Review eligibility is simulated: an order counts as finished 6 minutes after it is placed
* AI search is off by default. Turn it on by deploying `supabase/functions/ai-search`, setting `GEMINI_API_KEY` (Google AI Studio free tier) or `ANTHROPIC_API_KEY` as a Supabase secret, and changing `AI_SEARCH` to `true` in `auth.js`. Each student has 30 AI searches a day
* Privacy: only the typed search words are sent to the AI provider, never listings or account details. On Google's free tier, prompts may be used to improve Google products, so the search box warns users not to type personal information
