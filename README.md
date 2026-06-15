# 🚗 Namlo-Rides

A real-time ride-sharing simulator built for the Namlo Technologies Frontend Internship Challenge.
Two browser tabs — one Rider and one Driver — stay synchronized in real time through Firebase Realtime Database. Completed, cancelled, and rejected rides are persisted to MockAPI for ride history.

## ✨ Features

- Real-time Rider ↔ Driver synchronization
- Live driver location tracking
- Interactive maps with React Leaflet
- Ride request, acceptance, cancellation, rejection, and completion flows
- Ride history persistence
- Driver online/offline presence detection
- State-machine driven ride lifecycle validation
- Optimized rendering with React memoization techniques
- Fully typed with TypeScript

## 🛠 Tech Stack

- React 19
- TypeScript
- Vite
- Redux Toolkit
- RTK Query
- Firebase Realtime Database
- MockAPI.io
- React Leaflet
- Tailwind CSS

---

# 🚀 Getting Started

## 1. Clone the Repository

```bash
git clone <repo-url>
cd namlo-rides
npm install
```

## 2. Configure Firebase

1. Create a project in Firebase Console.
2. Disable Google Analytics.
3. Open **Realtime Database**.
4. Create a database in **Test Mode**.
5. Select a region.
6. Create a Web App.
7. Copy the generated Firebase configuration.

Example:

```js
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  databaseURL: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "...",
};
```

---

## 3. Configure MockAPI

1. Create a project on MockAPI.io.
2. Copy the Base URL.
3. Create a resource named:

```txt
ride-history
```

4. Add the following fields:

| Field         | Type   |
| ------------- | ------ |
| rideId        | String |
| status        | String |
| riderName     | String |
| driverName    | String |
| pickupAddress | String |
| destAddress   | String |
| fare          | Number |
| requestedAt   | String |
| completedAt   | String |

---

## 4. Environment Variables

Create:

```bash
cp .env
```

Fill in:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

VITE_MOCKAPI_BASE_URL=
```

---

## 5. Start Development Server

```bash
npm run dev
```

---

# 🧪 Testing the Ride Flow

Open two browser tabs.

### Rider Tab

1. Login as Rider
2. Select destination
3. Request ride

### Driver Tab

1. Login as Driver
2. Toggle Online
3. Accept ride
4. Arrive at pickup location
5. Start ride
6. Complete ride

### Expected Behavior

- Driver receives ride requests instantly.
- Rider sees live ride updates.
- Driver marker moves on the map in real time.
- Completion and cancellation messages remain visible briefly before reset.
- Completed rides appear in History.

---

# 🏗 Architecture

## Hybrid Data Architecture

### Firebase Realtime Database

Used for:

- Active ride state
- Driver location updates
- Driver presence tracking
- Real-time synchronization

Why:

- WebSocket-based communication
- Sub-second updates
- Cross-tab synchronization

### MockAPI

Used for:

- Completed rides
- Cancelled rides
- Rejected rides
- Historical ride records

Why:

- Simple REST persistence
- Easy setup without a backend
- Suitable for challenge requirements

---

# 🔄 Ride State Machine

```txt
idle
 │
 └──► requested
          │
          ├──► rejected
          ├──► cancelled
          │
          ▼
       accepted
          │
          ▼
  driver_arriving
          │
          ▼
     in_progress
          │
          ├──► cancelled
          │
          ▼
      completed
          │
          ▼
         idle
```

All state transitions are validated through:

```ts
canTransition();
assertTransition();
```

Invalid transitions are blocked before reaching Firebase.

---

# ⚡ Reliability Features

## Sudden Disruption Handling

### Rider Closes Browser

Unanswered ride requests automatically expire after a timeout period.

### Driver Disconnects

Firebase `onDisconnect()` automatically updates:

```ts
isOnline: false;
```

allowing presence status to remain accurate even during unexpected disconnects.

---

# 🚀 Performance Optimizations

### React.memo

Applied to:

- MapView
- DriverMarker
- RiderMarker
- DestMarker
- StatusBadge

Prevents unnecessary rerenders.

### useMemo

Used for:

- Marker position calculations
- Derived map state

### useCallback

Used for:

- Ride actions
- Event handlers

Maintains stable references for memoized children.

---

# 🧹 Resource Cleanup

| Resource                     | Cleanup               |
| ---------------------------- | --------------------- |
| Firebase listeners           | off()                 |
| Driver simulation interval   | clearInterval()       |
| Retry interval               | clearInterval()       |
| Browser event listeners      | removeEventListener() |
| Firebase disconnect handlers | cancel()              |

All listeners, intervals, and subscriptions are properly cleaned up during component unmount.

---

# 📁 Project Structure

```txt
src/
├── types/
│   └── index.ts
│
├── lib/
│   ├── constants.ts
│   ├── firebase.ts
│   ├── leafletIcons.ts
│   └── stateMachine.ts
│
├── store/
│   ├── authSlice.ts
│   ├── rideSlice.ts
│   ├── historyApi.ts
│   └── index.ts
│
├── hooks/
│   ├── useFirebaseSync.ts
│   └── useRideActions.ts
│
├── components/
│   ├── ui
│   │    ├── Button.tsx
│   │    └── StatusBadge.tsx
│   ├── map
│   │    ├── MapMarkers.tsx
│   │    └── MapView.tsx
│   ├── Navbar.tsx
│   ├── DriverPanel.tsx
│   ├── RiderPanel.tsx
│   ├── ProtectedLayout.tsx
│   └── VisualTimer.tsx
│
└── pages/
    ├── LoginPage.tsx
    ├── DashboardPage.tsx
    └── HistoryPage.tsx
```

---

# ⚠️ Known Limitations

### Cross-Tab Write Races

Current implementation relies on last-write-wins behavior.

Production solution:

```ts
runTransaction();
```

for atomic state transitions.

### Open Security Rules

Current configuration:

```json
{
  ".read": true,
  ".write": true
}
```

Production solution:

- Firebase Authentication
- User-scoped security rules
