# Techno Pharmacy Security Specification

## 1. Data Invariants
1. **Strict PII Isolation**: A user's profile document (`/users/{userId}`) containing `email`, `phone`, `addressLine`, `city`, `state`, and `pincode` is readable only by the owning user (`request.auth.uid == userId`) or an administrator. Blanket `isSignedIn()` reads and non-admin `list` queries on `/users` are denied.
2. **Cart Ownership**: Cart items (`/users/{userId}/cart/{itemId}`) can only be read, created, updated, or deleted by the authenticated owner (`request.auth.uid == userId`), with bounded quantities (`1..50`) and positive prices.
3. **No Self-Assigned Admin Privileges**: A user cannot create or update `/users/{userId}` with `role == 'admin'`, nor write to `/admins/{adminId}` unless already an admin.
4. **Prescription Gate on Orders**: If an order has `requiresPrescription == true`, `prescriptionUrl` must be a non-empty HTTPS URL pointing to a verified storage object; orders always initialize with `status == 'Order Placed'`, `riderId == ''`, and `createdAt == request.time`.
5. **Sequential Rider State Machine & Terminal Locking**: Customers can only cancel their own order while `status == 'Order Placed'`. Only verified riders (`/riders/{uid}`) or admins may advance an order through `Order Placed -> Packed -> Picked up by Rider -> Out for Delivery -> Delivered`. Once an order reaches `Delivered` or `Cancelled`, non-admin updates are permanently locked.
6. **Temporal Integrity & Path Hardening**: Every document ID path variable is validated with `isValidId()`, all strings enforce `.size()` bounds, all arrays enforce `.size()` bounds, and `createdAt`/`updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Ghost Field Shadow Create (`/users/{uid}`)**: `{ ..., "isVerifiedAdmin": true }` -> `PERMISSION_DENIED` (`keys().hasOnly(...)`).
2. **Self-Assigned Admin Role (`/users/{uid}`)**: `{ ..., "role": "admin" }` -> `PERMISSION_DENIED`.
3. **PII Cross-Read (`GET /users/victimUid`)**: Authenticated non-admin `attackerUid` reading `victimUid` -> `PERMISSION_DENIED`.
4. **Unverified Admin Email Spoof**: Token with `email: "vadhanshashank95@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
5. **Resource Poisoning ID (`CREATE /orders/<2KB string>`)**: Document ID exceeding 128 chars or containing invalid chars -> `PERMISSION_DENIED` (`isValidId`).
6. **Cart Price Tampering (`UPDATE /users/{uid}/cart/{id}`)**: Updating `price` or `quantity: 99999` -> `PERMISSION_DENIED`.
7. **Prescription Bypass (`CREATE /orders/{id}`)**: `{ ..., "requiresPrescription": true, "prescriptionUrl": "" }` -> `PERMISSION_DENIED`.
8. **Order Status Jump by Customer (`UPDATE /orders/{id}`)**: Customer setting `status: "Delivered"` -> `PERMISSION_DENIED`.
9. **Rider State Skipping (`UPDATE /orders/{id}`)**: Rider jumping directly from `"Order Placed"` to `"Delivered"` -> `PERMISSION_DENIED`.
10. **Terminal State Mutation (`UPDATE /orders/{id}`)**: Updating an order whose `existing().status == "Delivered"` -> `PERMISSION_DENIED`.
11. **Backdated Timestamp (`CREATE /orders/{id}`)**: Supplying client-side `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
12. **Catalog Poisoning (`CREATE /products/{id}`)**: Non-admin customer attempting to insert or overwrite a product -> `PERMISSION_DENIED`.
