# Campus List & Found — University Lost Item Portal

A full-featured Lost & Found web application designed for university campuses. Students can submit formal lost-item complaints with optional photographs, log found items, track complaint statuses, receive automatic match notifications, and manage their active complaints. Campus security/admin staff can review reports and update recovery statuses.

## Features

1. **Lost Item Complaint Module (`I Lost Something`)**
   - Required fields: Item name, Item category, Detailed description, Lost location (with campus building suggestions), Lost date.
   - Optional fields: Approximate time, Photograph upload (JPG, PNG, or WebP up to 5 MB), Additional information.
2. **Found Item Reporting (`I Found Something`)**
   - Dedicated flow for students or staff who discover an item, including turn-in/handoff location.
3. **Smart Lost & Found Matching**
   - Automatically compares `lostReports` and `foundReports` by **item name, category, description keywords, location, and date proximity** to compute a match confidence score and notify the student.
4. **Complaint Tracking (`My Complaints`)**
   - 5-stage lifecycle: `Submitted` → `Under Review` → `Matching Found Item` → `Resolved` / `Closed`.
   - Students can **update** or **withdraw** eligible complaints (`Submitted`, `Under Review`, `Matching Found Item`).
5. **Separate Student & Admin Sites**
   - **Student Portal (`/`)**: Students sign in or register using their College Roll Number / Student ID (or personal email) to submit reports, upload photos, and track/update/withdraw their own complaints. No admin login is exposed on the student site.
   - **Admin / Security Portal (`/admin`)**: Separate URL (`/admin`) for Campus Security & Admin Desk to review all complaints, manage found items, and update recovery statuses.
   - **Admin Credentials**: Staff ID `2468024680` / `123456789`
6. **Dual Mode: Demo Mode & Firebase Live**
   - Works immediately out-of-the-box in **Demo Mode** (`localStorage` + seeded university sample data).
   - Switches automatically to **Firebase (Firestore + Storage)** when `.env` credentials are provided.

## Running Locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Connecting Firebase (Optional)

1. Create a Firebase project and enable **Firestore Database** and **Firebase Storage**.
2. Copy `.env.example` to `.env` and fill in your `VITE_FIREBASE_*` keys.
3. Deploy the included `firestore.rules` and `storage.rules` to your Firebase project.

### Firestore `lostReports` Schema

```json
{
  "studentId": "firebase_user_id",
  "itemName": "Wallet",
  "category": "Personal belongings",
  "description": "Black leather wallet",
  "location": "College Library",
  "lostDate": "2026-12-05",
  "approximateTime": "14:30",
  "additionalInfo": "",
  "imageUrl": "firebase_storage_url",
  "status": "submitted",
  "createdAt": "server_timestamp"
}
```
