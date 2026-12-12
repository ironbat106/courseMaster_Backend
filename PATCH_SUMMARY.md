# Backend Patch Summary — Independent Source Audit

This repository was prepared from the supplied original CourseMaster backend source. The changes below are an independent implementation and are not a copy of another student's report.

## Main changes

- Replaced plaintext password comparison with bcrypt verification and suspended-account checks.
- Made JWT middleware fail closed, reload current role/status from MongoDB, and require the Bearer scheme.
- Restricted admin registration to a server-side key comparison; public role input is not trusted.
- Corrected enrollment creation and duplicate detection; validated selected batch IDs.
- Scoped lesson progress updates to the authenticated student's enrollment, validated lesson membership, and awaited persistence.
- Corrected quiz scoring to a 0–100 scale and validated answer count and option indices.
- Removed quiz answer keys from public course payloads. Added an admin-only course editor endpoint and per-student submission answer-key snapshots for post-submission review.
- Corrected admin assignment filtering and added assignment lesson/course consistency validation.
- Corrected CORS method handling, Zod issue serialization, and Mongoose update validation.
- Guarded destructive seeding behind an explicit flag and private environment-supplied passwords.
- Replaced the backend environment template and corrected the API documentation base path.

## Verification

See `VERIFICATION_NOTES.md` and run `npm test`. Database-backed API integration must still be performed with a configured local MongoDB instance.
