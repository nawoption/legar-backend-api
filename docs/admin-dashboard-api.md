# Admin dashboard API contract

All endpoints below require `Authorization: Bearer <admin JWT>` except the existing login endpoint.

## Devices

`GET /api/devices/admin/all` returns the newest-seen devices first. Each record includes the stored `deviceInfo`, activation fields, timestamps, `subscriptionStatus` (`trial`, `lifetime`, or `expired`), and `trialRemainingMs`.

## Admins

- `GET /api/admin/all` lists admins without password fields.
- `POST /api/admin` creates an admin with `{ name, email, password }`; password must be at least 8 characters.
- `PATCH /api/admin/:id` updates any provided `{ name, email, password }` field.
- `DELETE /api/admin/:id` deletes an admin. The currently authenticated admin cannot delete their own account.

Duplicate emails return `409`. Invalid input returns `400`. Missing or invalid JWTs return `401`.
