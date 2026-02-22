# 📋 CHANGES — Abuse Detection Web App Bug Fixes

**Date:** 2026-02-22  
**Author:** Antigravity (AI Code Assistant)  
**Scope:** Bug fixes across backend and frontend — no new features added.

---

## 🔧 Backend Changes

---

### 1. `Backend/controller/user.controller.js`
**Bug Fixed:** Server crash when logging in with a non-existent email.

**What was wrong:**  
`bcrypt.compare(password, user.password)` was called *before* checking if `user` was `null`. If the email didn't exist in the database, `user` would be `null` and accessing `user.password` would throw a `TypeError`, crashing the server with a 500 instead of returning a clean 400 error.

**What was changed:**  
Moved the `!user` check to *before* `bcrypt.compare()` so it short-circuits safely.

```js
// ❌ Before
const user = await User.findOne({ email });
const isMatch = await bcrypt.compare(password, user.password); // 💥 crash if user null
if (!user || !isMatch) { ... }

// ✅ After
const user = await User.findOne({ email });
if (!user) {
  return res.status(400).json({ error: "Invalid user credential" });
}
const isMatch = await bcrypt.compare(password, user.password);
if (!isMatch) { ... }
```

---

### 2. `Backend/models/user.model.js`
**Bug Fixed:** `confirmPassword` being stored in the database.

**What was wrong:**  
`confirmPassword` was defined as a field in the Mongoose schema, causing it to be saved to MongoDB on every signup. This field is only needed at the form-validation level — it has no business being in the database.

**What was changed:**  
Removed `confirmPassword` from the schema entirely. The controller already validates it before reaching the DB call.

---

### 3. `Backend/utils/simpleFilter.js`
**Bug Fixed:** Filter bypass using special characters.

**What was wrong:**  
The line that strips special characters (like `@`, `!`, `$`) from the message before checking against the abuse word list was **commented out**. This meant words like `f@ke`, `$hit`, or `ch*tiya` could sneak past the filter, even though those exact leet-speak variants ARE in the word list.

**What was changed:**  
Uncommented the `.replace(/[@!$%^&*...]/g, "")` step so the text is properly normalized before matching.

---

### 4. `Backend/SocketIO/server.js`
**Bug Fixed:** Socket.IO CORS was hardcoded to the wrong port.

**What was wrong:**  
The CORS `origin` was hardcoded to `http://localhost:3001`, but the backend itself runs on port `4002` and the Vite frontend runs on port `5173`. This mismatch would block WebSocket connections in many environments.

**What was changed:**  
Changed the origin to read from `process.env.FRONTEND_URL`, with a fallback to `http://localhost:5173` (Vite's default dev port).

---

### 5. `Backend/index.js`
**Bug Fixed:** Express CORS accepting requests from any origin.

**What was wrong:**  
`app.use(cors())` with no configuration accepts cross-origin requests from *every* domain. This is a security risk — any website could make API calls to your backend.

**What was changed:**  
Added explicit `origin` (reads from `FRONTEND_URL` env var) and `credentials: true` so cookies work correctly across origins.

---

### 6. `Backend/.env`
**Enhancement:** Added `FRONTEND_URL` variable.

**Why:**  
Both the Express CORS fix (Bug #5) and the Socket.IO CORS fix (Bug #4) now read from `process.env.FRONTEND_URL`. Having it in one place means you only need to change it once when deploying to production.

```
FRONTEND_URL=http://localhost:5173
```

---

## 🖥️ Frontend Changes

---

### 7. `Frontend/src/context/AuthProvider.jsx`
**Bug Fixed:** App crash on load for logged-in users due to `JSON.parse` on a raw JWT string.

**What was wrong:**  
The code did `JSON.parse(Cookies.get("jwt"))`. But the `jwt` cookie contains a raw JWT token string (like `eyJhbGciOi...`), which is **not valid JSON**. Calling `JSON.parse` on it throws a `SyntaxError` that would crash the entire React app on startup.

**What was changed:**  
Replaced the bare `JSON.parse` with a `getInitialState()` helper that wraps parsing in a `try/catch`. If parsing fails (e.g. the cookie is a raw JWT), it safely returns `undefined` so the app treats the user as logged out gracefully.

```js
// ❌ Before — crashes if cookie is raw JWT
const initialUserState = Cookies.get("jwt") || localStorage.getItem("ChatApp");
const [authUser] = useState(initialUserState ? JSON.parse(initialUserState) : undefined);

// ✅ After — safe fallback
const getInitialState = () => {
  try {
    const raw = Cookies.get("jwt") || localStorage.getItem("ChatApp");
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined; // raw JWT or corrupt data — treat as logged out
  }
};
const [authUser] = useState(getInitialState);
```

---

### 8. `Frontend/src/context/useGetSocketMessage.js`
**Bug Fixed:** TypeError when socket hasn't connected yet.

**What was wrong:**  
`socket.on("newMessage", ...)` was called unconditionally. But `socket` is initially `null` (it's only set after the user connects). Calling `.on()` on `null` throws a `TypeError` that breaks the entire Messages view.

**What was changed:**  
Added an early return guard: `if (!socket) return;` at the top of the `useEffect`. This makes the hook safely skip registration when socket isn't ready yet.

---

## ✅ Summary Table

| # | File | Issue | Severity |
|---|------|-------|----------|
| 1 | `user.controller.js` | Null crash on login | 🔴 High |
| 2 | `user.model.js` | Unnecessary DB field | 🟡 Medium |
| 3 | `simpleFilter.js` | Filter bypass via special chars | 🔴 High |
| 4 | `SocketIO/server.js` | Wrong CORS port hardcoded | 🔴 High |
| 5 | `index.js` | Wildcard CORS (security risk) | 🟠 Medium-High |
| 6 | `AuthProvider.jsx` | JSON.parse crash on startup | 🔴 High |
| 7 | `useGetSocketMessage.js` | Null socket TypeError | 🟡 Medium |

> **Nothing was deleted or refactored** — all changes are surgical and minimal to avoid breaking existing behaviour.

---

## 🛡️ Zod Validation — Added 2026-02-22

**Scope:** Input validation on both backend (middleware) and frontend (react-hook-form).

---

### 9. `Backend/schemas/user.schema.js` *(NEW)*
**Why:** Centralised Zod schemas for signup and login. Adapted from the user-provided template to match the actual app fields (`fullname`, `email`, `password`, `confirmPassword` instead of `username`). Uses a shared `passwordSchema` to avoid repeating the 4 regex rules.

Password rules enforced:
- Min 6 / Max 20 chars
- At least one uppercase letter
- At least one lowercase letter
- At least one digit
- At least one special character
- `signUpSchema` uses `.refine()` to ensure `password === confirmPassword`

---

### 10. `Backend/middleware/validateRequest.js` *(NEW)*
**Why:** A generic reusable Express middleware that takes any Zod schema and validates `req.body` against it.
- Uses `safeParse` (never throws)
- On failure → returns `400` with `{ error: "Validation failed", details: [{ field, message }] }`
- On success → replaces `req.body` with the clean, type-safe parsed data and calls `next()`

---

### 11. `Backend/routes/user.route.js`
**Why:** Plugged `validateRequest(signUpSchema)` and `validateRequest(signInSchema)` into the signup and login routes. Bad input is now rejected **before** it ever reaches the controller or the database.

```js
router.post("/signup", validateRequest(signUpSchema), signup);
router.post("/login",  validateRequest(signInSchema),  login);
```

---

### 12. `Frontend/src/schemas/user.schema.js` *(NEW)*
**Why:** Same Zod schemas (without `.strict()` to avoid react-hook-form conflicts) used on the frontend so validation rules are consistent between client and server.

---

### 13. `Frontend/src/components/Login.jsx`
**What changed:** Added `zodResolver(signInSchema)` to `useForm()`. Error messages are now descriptive Zod messages instead of the generic `"This field is required"`.

---

### 14. `Frontend/src/components/Signup.jsx`
**What changed:** Added `zodResolver(signUpSchema)` to `useForm()`. Removed the manual `watch` + `validatePasswordMatch` logic — password matching is now handled entirely by Zod's `.refine()`. All error messages are descriptive and field-specific.

---

## ✅ Updated Summary Table

| # | File | Change | Type |
|---|------|--------|------|
| 1 | `user.controller.js` | Null crash on login | 🐛 Bug Fix |
| 2 | `user.model.js` | Removed confirmPassword from DB | 🐛 Bug Fix |
| 3 | `simpleFilter.js` | Re-enabled special char filter | 🐛 Bug Fix |
| 4 | `SocketIO/server.js` | CORS hardcoded wrong port | 🐛 Bug Fix |
| 5 | `index.js` | Wildcard CORS removed | 🐛 Bug Fix |
| 6 | `AuthProvider.jsx` | JSON.parse crash fixed | 🐛 Bug Fix |
| 7 | `useGetSocketMessage.js` | Null socket guard | 🐛 Bug Fix |
| 8 | `.env` | Added FRONTEND_URL | ✨ Enhancement |
| 9 | `Backend/schemas/user.schema.js` | Zod schemas (new) | ✨ Feature |
| 10 | `Backend/middleware/validateRequest.js` | Validation middleware (new) | ✨ Feature |
| 11 | `Backend/routes/user.route.js` | Wired Zod to routes | ✨ Feature |
| 12 | `Frontend/src/schemas/user.schema.js` | Frontend Zod schemas (new) | ✨ Feature |
| 13 | `Frontend/src/components/Login.jsx` | zodResolver integrated | ✨ Feature |
| 14 | `Frontend/src/components/Signup.jsx` | zodResolver + .refine() | ✨ Feature |
