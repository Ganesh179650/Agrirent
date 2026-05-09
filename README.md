# AgriRent - Farm Machinery Rental Platform

AgriRent is a modern, full-stack web application designed to connect farmers with agricultural equipment owners. It allows owners to list their machinery for rent and farmers to easily browse, book, and manage equipment rentals.

![AgriRent Logo](client/public/tractor.svg)

## 🌟 Features

- **PWA (Progressive Web App):** Installable on Android, iOS, and Desktop with an app-like feel.
- **Equipment Browsing:** Filter machinery by category, location, and price.
- **Rental Workflow:** 
    - Farmers can send rental requests with specific dates and acre requirements.
    - Owners can accept or reject incoming requests.
    - Automated availability management (listings become "rented" upon acceptance).
    - "Complete Work" workflow to return equipment to available status.
- **Dashboard Stats:** Track total earnings (for owners) and total spent (for farmers) based on completed tasks.
- **Responsive Design:** Optimized for both mobile and desktop use with a bottom navigation bar for mobile.
- **Secure Authentication:** Phone-based login with role-based access control.

## 🚀 Tech Stack

- **Frontend:** React, Vite, Vanilla CSS
- **Backend:** Node.js, Express
- **Database:** SQLite (Better-SQLite3)
- **Utilities:** Lucide-like SVG icons, JWT Authentication

## 🛠️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd agri-help
   ```

2. **Install dependencies:**
   ```bash
   npm install
   cd client && npm install
   cd ..
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   This will start both the backend (Port 3000) and the frontend (Port 5173).

4. **Access the application:**
   - Local: `http://localhost:5173`
   - Network: `http://<your-ip-address>:5173` (Use this for testing on mobile devices)

## 📱 PWA Installation

To install as a native-feeling app on your mobile device:

- **Android (Chrome):** Click the "Install App" button in the menu or use "Add to Home Screen".
- **iOS (Safari):** Tap the Share button and select "Add to Home Screen".

> **Note:** For automatic installation on a local network (HTTP), you may need to enable the `chrome://flags/#unsafely-treat-insecure-origin-as-secure` flag in Chrome and add your local IP address.

## 📂 Project Structure

```text
├── client/              # React frontend
│   ├── public/          # Static assets, manifest, service worker
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page views
│   │   ├── styles/      # Global and component styles
│   │   └── utils/       # API clients and helpers
├── server/              # Express backend
│   ├── data/            # SQLite database storage
│   ├── routes/          # API endpoints
│   └── middleware/      # Auth and upload middleware
└── package.json         # Root scripts for concurrent development
```

## 📄 License

This project is licensed under the MIT License.
