# ❤️ LifeLink — Smart Emergency Blood & Organ Donor Network (MERN)

LifeLink connects **donors**, **patients** and **hospitals** during medical emergencies.

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite, React Router 7, Tailwind CSS 3 |
| API calls | Axios (JWT interceptor) |
| Backend | Node.js + Express 4 |
| Database | MongoDB Atlas + Mongoose 8 |
| Auth | JWT (jsonwebtoken) + bcrypt (bcryptjs) |
| Uploads | Multer (profile photos) |

> **About the migration.** The original LifeLink (the `home/`, `loginpage/`, `patient/` and `hospital-donor/` folders) was a static HTML/CSS/JS prototype. All of its data lived in the browser's `localStorage`, and it had no backend. This version keeps every feature and the red / navy / blush theme. It moves the frontend to React and adds a real Express + MongoDB backend, so the three roles now share one database and are connected to each other. The old folders are left untouched for reference.

---

## 1. Quick start

### Easiest way (Windows): double-click `START-LIFELINK.bat`
1. Install Node.js (LTS) from nodejs.org, if you don't have it.
2. Double-click **`START-LIFELINK.bat`** in this folder.
3. The first time, it asks for your MongoDB Atlas link. Paste it and press Enter.
4. The browser opens LifeLink by itself. Next time, just double-click again.

The script installs packages, creates `server/.env` (with a random JWT secret), adds demo accounts and starts both servers. If it can't connect to Atlas, it tells you what to fix and asks for the link again next time.

### Manual way

**Requirements:** Node.js 18+ and a MongoDB Atlas cluster (the free tier is fine).

```bash
# 1. Install everything (root, server, client)
npm run install-all

# 2. Configure the backend
cp server/.env.example server/.env
#    -> paste your Atlas connection string into MONGO_URI
#    -> set JWT_SECRET to a long random string

# 3. (optional) Add demo hospitals + a demo donor and patient
npm run seed

# 4. Run API (http://localhost:5000) and React app (http://localhost:5173) together
npm run dev
```

In Atlas, under **Network Access**, allow your IP address. Otherwise the server can't connect.

**Demo accounts** (created by `npm run seed`; the seed only *adds* data and never deletes anything):

| Role | Email | Password |
|---|---|---|
| Hospital | `pgi@lifelink.demo` (also fortis@, max@, govtmohali@) | `Hospital@123` |
| Donor (O-) | `donor@lifelink.demo` | `donor123` |
| Patient | `patient@lifelink.demo` | `patient123` |

**Production (one port):** run `npm run build`, set `NODE_ENV=production` in `server/.env`, then run `npm start`. Express serves the built React app from `client/dist` and the API from `/api`.

---

## 2. End-to-end workflows

1. **Patient** signs up and raises an emergency (blood group + units, or an organ) at a hospital.
   - The server links the request to the registered hospital.
   - It then notifies **every available donor with a compatible blood group** (organ requests go to all available donors) and the hospital.
2. **Donor** sees the matched emergencies on their dashboard. Requests in the donor's own city come first, then Critical ones.
   - The donor taps **Accept**. The update is atomic, so two donors can't accept the same request.
   - The patient is notified with the donor's name and phone number, and the hospital is told a donor has been assigned.
3. **Hospital** (or the patient) marks the donation **Completed**, and everyone involved is notified.
4. Separately, a **donor can offer a donation to a hospital**, using the full original form with health checks.
   - The hospital sees these under **Donor Requests**. Health concerns are flagged (low hemoglobin, under 50 kg, smoker, chronic disease).
   - The hospital clicks **Accept / Reject**, and the donor is notified.
5. **Profiles**: every role can edit their details and upload a profile photo. Photos are saved in `server/uploads`.

Blood compatibility used for matching (recipient ← donors): O- ← O- · O+ ← O-, O+ · A- ← O-, A- · A+ ← O-, O+, A-, A+ · B- ← O-, B- · B+ ← O-, O+, B-, B+ · AB- ← O-, A-, B-, AB- · AB+ ← everyone.

---

## 3. Project structure

```
LifeLink/
├── client/                      React + Vite frontend
│   ├── index.html               single HTML page React mounts into (#root)
│   ├── tailwind.config.js       LifeLink theme colours (brand red, navy, blush)
│   └── src/
│       ├── main.jsx             BrowserRouter + Context providers
│       ├── App.jsx              all routes (nested, protected, role-based)
│       ├── api/                 axios.js (instance + interceptors), services.js (one function per endpoint)
│       ├── context/             AuthContext, NotificationContext, ToastContext
│       ├── hooks/useApi.js      custom hook: useEffect + loading / error / data
│       ├── layouts/             PublicLayout, DashboardLayout (<Outlet />)
│       ├── routes/              ProtectedRoute, GuestRoute, RoleRedirect
│       ├── components/
│       │   ├── layout/          Navbar, Sidebar, Topbar, NotificationBell, Footer, Logo
│       │   ├── ui/              Button, Card, StatCard, Badge, FormField, Modal, Loader, ErrorMessage, EmptyState, FilterTabs, DetailGrid, Avatar, PageHeader
│       │   ├── auth/            RoleSelector, SignupForm, LoginForm
│       │   ├── requests/        EmergencyRequestForm, EmergencyRequestCard, EmergencyRequestList, DonationRequestCard
│       │   └── profile/         AvatarUpload, ProfileForm
│       ├── pages/               Home, Auth, HospitalRegister, NotFound, patient/, donor/, hospital/, shared/
│       └── utils/               constants, validators, format
├── server/                      Express API
│   ├── server.js                connect to Atlas, then listen
│   ├── app.js                   middleware (CORS, JSON, static uploads) + routes
│   ├── config/db.js             Mongoose connection
│   ├── models/                  User, Hospital, EmergencyRequest, DonationRequest, Notification
│   ├── controllers/             auth, user, hospital, emergency, donation, notification
│   ├── routes/                  one router per resource
│   ├── middleware/              auth (protect / authorize / requireHospital), upload (multer), error
│   ├── utils/                   constants (blood compatibility), notify, generateToken, ApiError
│   └── seed.js                  optional demo data
└── home/ loginpage/ patient/ hospital-donor/   ← original static version (kept for reference)
```

### MongoDB collections (5)
`users` · `hospitals` · `emergencyrequests` · `donationrequests` · `notifications`

### REST API

| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | donor / patient sign-up |
| POST | `/api/auth/register-hospital` | public | hospital registration |
| POST | `/api/auth/login` | public | login (checks the selected role) |
| GET | `/api/auth/me` | any | restore the session from the JWT |
| PUT | `/api/users/profile` | any | update profile |
| PUT | `/api/users/avatar` | any | upload profile photo (multipart) |
| GET | `/api/hospitals` | public | hospital dropdowns |
| GET | `/api/stats` | public | live numbers on home / login |
| POST | `/api/emergencies` | patient | raise an emergency (+ donor matching) |
| GET | `/api/emergencies/mine?status=` | patient | my requests |
| GET | `/api/emergencies/matches?type=` | donor | compatible pending emergencies |
| GET | `/api/emergencies/accepted` | donor | emergencies I accepted |
| GET | `/api/emergencies/hospital?status=` | hospital | emergencies at my hospital |
| GET | `/api/emergencies/:id` | owner / donor / hospital | details |
| PATCH | `/api/emergencies/:id/accept` | donor | accept |
| PATCH | `/api/emergencies/:id/complete` | patient, hospital | mark completed |
| PATCH | `/api/emergencies/:id/cancel` | patient | cancel |
| POST | `/api/donations` | donor | donation request to a hospital |
| GET | `/api/donations/mine?status=` | donor | my donation requests |
| GET | `/api/donations/hospital?status=` | hospital | incoming requests + summary |
| PATCH | `/api/donations/:id/status` | hospital | Accepted / Rejected |
| GET | `/api/notifications` | any | latest + unread count |
| PATCH | `/api/notifications/:id/read`, `/read-all` | any | mark read |

---

## 4. Where each React concept is used (syllabus map)

### 1. React basics
| Concept | Where |
|---|---|
| Why React | Reusable components replace 5 copy-pasted HTML pages. State replaces manual `innerHTML` building in `patient.js` / `hospital-requests.js`. |
| Vite setup & structure | `client/vite.config.js`, `client/index.html`, `src/main.jsx`, folder layout above |
| JSX | every component, e.g. `pages/Home.jsx` (expressions, fragments, `className`) |
| Functional components | all components are functions, e.g. `components/ui/StatCard.jsx` |
| Reusability & organisation | `components/ui/*` are used on every dashboard. `EmergencyRequestCard` serves all three roles. `FormSection` is used 4× in `DonateForm.jsx`. |
| Virtual DOM | comment in `main.jsx`. `pages/Auth.jsx`: `/login` and `/register` render the same `<Auth>` element, so React's diff keeps the same DOM node and only toggles the `is-flipped` class. That's why the 3D flip animates. |

### 2. Components & props
| Concept | Where |
|---|---|
| Navbar / Sidebar / Cards / Forms | `components/layout/Navbar.jsx`, `Sidebar.jsx`, `components/ui/Card.jsx`, `StatCard.jsx`, `components/requests/EmergencyRequestForm.jsx`, `components/auth/*Form.jsx` |
| Parent → child props | `FilterTabs` (`options`, `value`, `onChange`), `StatCard` (`icon`, `label`, `value`, `tone`), `EmergencyRequestCard` (`request`, `actions`, `to`) |
| **Prop drilling** | `DashboardLayout` → `Sidebar` → `SidebarUserCard` → `Avatar`: the `user` prop passes through `Sidebar`, which doesn't need it itself. A second example is `MyRequests` → `EmergencyRequestList` → `EmergencyRequestCard`, which carries `renderActions`. Both are marked "PROP DRILLING" in the code. The unread badge in the same Sidebar reads Context directly, to show the alternative. |

### 3. Hooks
| Concept | Where |
|---|---|
| `useState` | everywhere, e.g. `SignupForm.jsx` (role, form, errors, submitting: **multiple state variables**) |
| `useEffect` + API calls | `hooks/useApi.js`, `AuthContext.jsx` (restore session on mount), `NotificationContext.jsx` (polling + cleanup) |
| Dependency arrays | `[]` runs once (`AuthContext`). `[status]` runs again when the filter tab changes (`MyRequests.jsx`, `DonorRequests.jsx`). `[isAuthenticated, refresh]` starts and stops polling (`NotificationContext`). |
| `useContext` / Context API | `AuthContext` (user, login, logout), `NotificationContext` (bell, badge, page), `ToastContext` (replaces `alert()`) |
| Custom hooks | `useApi`, `useAuth`, `useNotifications`, `useToast`, `pages/hospital/useDonationDecision.js` |
| `useRef` | `NotificationBell` (click outside), `AvatarUpload` (hidden file input), `useApi` (ignore stale responses) |

### 4. Events & forms
| Concept | Where |
|---|---|
| Event handling | `onClick`, `onChange`, `onSubmit` throughout |
| Synthetic events | `e.preventDefault()` in every form submit. `e.target.name/value/checked` in a single `handleChange` (`HospitalRegister.jsx`). `e.stopPropagation()` in `Modal.jsx`. |
| Controlled components | every input gets `value` + `onChange` from state (`components/ui/FormField.jsx`). Input is masked as you type (digits only for phone and pincode). |
| Validation | `utils/validators.js`: same rules as the original JS (10-digit phone, 6-digit pincode, BP `120/80`, age ≥ 18, strong hospital password). Errors show per field, and the server validates again. |
| Login & registration | `components/auth/LoginForm.jsx`, `SignupForm.jsx`, `pages/HospitalRegister.jsx` (live password checklist) |

### 5. Rendering
| Concept | Where |
|---|---|
| Conditional rendering | blood vs organ fields (`EmergencyRequestForm`, `DonateForm`), hospital role CTA (`SignupForm`), role-based action buttons (`EmergencyDetails.jsx`), `Modal` returns `null` when closed |
| Lists & keys | `.map()` with MongoDB `_id` keys (`EmergencyRequestList.jsx`), nav links from `NAV_LINKS` (`Sidebar.jsx`), toasts |
| Loading & error states | `Loader`, `ErrorMessage` (with **Try again** → `refetch`), `EmptyState`, button spinners. The pattern is in `MyRequests.jsx`: loading → error → empty → list. |

### 6. Routing
| Concept | Where |
|---|---|
| BrowserRouter / Routes | `main.jsx`, `App.jsx` |
| Route parameters | `/patient/requests/:id`, `/donor/emergencies/:id`, `/hospital/emergencies/:id` → `useParams()` in `EmergencyDetails.jsx`. Query params: `useSearchParams()` in `DonateForm.jsx` and `MyDonations.jsx`. |
| Nested routes | `/patient`, `/donor`, `/hospital` each have child routes (`index`, `profile`, …) |
| Layout components | `PublicLayout`, `DashboardLayout` with `<Outlet />` |
| Protected & role-based routes | `routes/ProtectedRoute.jsx` sends logged-out users to `/login` (remembering the page they wanted) and sends the wrong role to its own dashboard. `GuestRoute` keeps logged-in users off the login page. `RoleRedirect` handles `/dashboard`. |

### 7. API integration
| Concept | Where |
|---|---|
| Axios instance | `api/axios.js` (baseURL, timeout) |
| Request interceptor (JWT) | attaches `Authorization: Bearer <token>` |
| Response interceptor | readable error messages. On a 401 it fires an event, and `AuthContext` logs the user out. |
| Service layer | `api/services.js`: one function per Express route |
| JWT flow & token storage | `AuthContext.jsx`: the token is saved in `localStorage` (`lifelink_token`) and the session is restored with `GET /api/auth/me`. Server side: `middleware/auth.js`, `utils/generateToken.js`. bcrypt hashing is in `models/User.js`. |
| CORS | `server/app.js`: only origins in `CLIENT_URL` are allowed (preflight allows the `Authorization` header). Other origins get 403. |
| File upload | `AvatarUpload.jsx` (FormData) → `PUT /api/users/avatar` → `middleware/upload.js` (Multer) |

### 8. UI
| Concept | Where |
|---|---|
| Tailwind basics | utility classes everywhere. Theme in `tailwind.config.js`. Reusable `@layer components` classes (`.btn-primary`, `.card`, `.input`) in `src/index.css`. |
| Responsive layouts | mobile nav (`Navbar`), off-canvas sidebar under `lg` (`Sidebar` + `Topbar` menu button), responsive grids (`grid-cols-2 lg:grid-cols-4`) |
| Reusable UI components | `components/ui/*` |

---

## 5. Original → React migration map

| Original file | Now |
|---|---|
| `home/home.html` | `pages/Home.jsx` (+ live stats from `/api/stats`) |
| `loginpage/login.html`, `log.js` | `pages/Auth.jsx`, `LoginForm.jsx`, `SignupForm.jsx`, `RoleSelector.jsx` (flip card kept) |
| `patient/patientdashboard.html`, `patient-dashboard.js` | `pages/patient/PatientDashboard.jsx` (inline request form kept) |
| `patient/emergency-request.html`, `patient.js` | `pages/patient/NewEmergency.jsx` + `EmergencyRequestForm.jsx` |
| `patient/my-requests.html` | `pages/patient/MyRequests.jsx` + `shared/EmergencyDetails.jsx` (replaces the details `alert()`) |
| `patient/patient-profile.html` | `pages/shared/Profile.jsx` (now editable, with photo upload) |
| `hospital-donor/hospital-register.*` | `pages/HospitalRegister.jsx` |
| `hospital-donor/donor-requests.*` | `pages/donor/DonateForm.jsx` |
| `hospital-donor/hospital-requests.*` | `pages/hospital/DonorRequests.jsx` |
| localStorage `users`, `hospitalData` | `users`, `hospitals` collections |
| localStorage `lifeLinkRequests` | `emergencyrequests` collection |
| localStorage `donorRequests` | `donationrequests` collection |
| `alert()` / `confirm()` | `ToastContext`, `ConfirmModal` |

New pieces that connect the roles: donor matching, donors accepting emergencies, hospitals completing them, notifications, and profile photos.

> Note: Ensure all environment variables in `.env` are configured before running the server.
