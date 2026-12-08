# MediSlot — Clinic Appointment Booking & Consultation Queue System

ITUE301 AWDF Practical Examination project built with **React (Vite)**, **Express.js**, **MongoDB + Mongoose**, **JWT**, **node-cache**, and **Node.js EventEmitter**.

## Scenario Rules Implemented
- **Allowed Time Slots (8 slots):** `09:00 AM`, `09:30 AM`, `10:00 AM`, `10:30 AM`, `11:00 AM`, `11:30 AM`, `04:00 PM`, `04:30 PM`
- **Visit Types & Fee Rule:**
  - `in-person`: `doctor.consultationFee`
  - `video`: `Math.round(doctor.consultationFee * 0.8)` (20% discount for video consultation, computed on the server and derived during render on the frontend)
- **Seeded Accounts (`cd backend && npm run seed`):**
  - Doctor: `doctor@medislot.com` / `Doctor@123`
  - Patient: `patient@medislot.com` / `Patient@123`

---

## Richardson Maturity Model (Task 3)
This API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model because it organizes endpoints around distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia links in JSON responses.

---

## Mongoose Error Mapping Evidence (Task 4)
Invalid ObjectId (`CastError`) on `PATCH /api/v1/appointments/not-an-id/cancel`:
```json
{
  "success": false,
  "message": "Invalid _id format"
}
```
Duplicate slot clash (`409 Conflict`) on `POST /api/v1/appointments`:
```json
{
  "success": false,
  "message": "This time slot is already booked for the selected doctor"
}
```

---

## Caching Performance Evidence (Task 5)

### `GET /api/v1/doctors` Response Times (`MISS` vs `HIT`)
| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | 27.02 | 3.43 |
| 2 | 5.58 | 3.04 |
| 3 | 3.13 | 1.66 |
| **Average** | **11.91 ms** | **2.71 ms** |

**Interpretation:** Cache hits are over 4× faster on average (2.71 ms vs 11.91 ms) because `node-cache` serves the serialized doctor list directly from in-process RAM instead of querying and deserializing documents from MongoDB.

---

## Event-Driven Asynchronous Reminder Evidence (Task 5)
Captured server console log showing `POST /api/v1/appointments` returning `201` in `30.70 ms` **before** the 2-second simulated SMS reminder finishes:
```text
[REMINDER] start 2026-12-08T08:02:39.111Z | appointmentNo=MS1796716959095570 doctor="Dr. Priya Sharma" date=2026-12-09 slot=09:00 AM
[POST] [/api/v1/appointments] [201] [30.70 ms]
[REMINDER] done 2026-12-08T08:02:41.117Z | SMS reminder sent for MS1796716959095570
```

---

## Scaling Analysis: 3 Backend Instances Behind a Load Balancer (Task 5)
Running 3 stateful Express instances breaks in-process state because each instance has isolated memory:
1. **`node-cache`:** Cache invalidation (`PATCH /doctors/:id`) only clears the key on the one instance that handled the request, leaving the other 2 instances serving stale doctor availability; replace it with a shared **Redis** cache.
2. **In-process `EventEmitter`:** Events exist only inside the originating instance's memory and are lost if that instance crashes before the 2s job finishes; replace it with a durable external message broker/queue such as **BullMQ (Redis)** or **RabbitMQ**.
3. **Slot-clash check:** Two concurrent requests on different instances can both pass `findOne` before either writes, causing double-booking; enforce a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or a distributed Redis lock).
4. **Stateless design:** Moving cache, queues, and uniqueness constraints to shared external services keeps every API instance stateless so any load-balanced node can handle any request identically.

---

## Frontend Lazy Loading & Bundle Size (Task 2)

| Build | Main JS Bundle | Gzipped | Separate `DoctorPanel` Chunk |
| --- | --- | --- | --- |
| Before `React.lazy` | `178.80 kB` (`index-Dua50LKQ.js`) | `57.84 kB` | None (bundled in main) |
| After `React.lazy` | `178.21 kB` (`index-CsGC84Go.js`) | `58.03 kB` | `2.02 kB` (`DoctorPanel-CsESMiSh.js`, gzip `1.04 kB`) |

### `npm run build` Output (After Lazy Loading)
```text
dist/index.html                        0.42 kB │ gzip:  0.29 kB
dist/assets/index-DpiayBIB.css         2.42 kB │ gzip:  0.91 kB
dist/assets/DoctorPanel-CsESMiSh.js    2.02 kB │ gzip:  1.04 kB
dist/assets/index-CsGC84Go.js        178.21 kB │ gzip: 58.03 kB
✓ built in 1.03s
```

---

## Running Locally
1. **Backend:**
   ```bash
   cd backend
   npm install
   npm run seed
   npm start
   ```
2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

