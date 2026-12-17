# Project memory

## Product intent & audience

- **ByteCamp Management Portal** — internal admin site for managing ByteCamp team member records.
- Admin-only audience: single admin account gates the app; login is the first page. Credentials come via `.bolt/prompt` and are injected securely — never hardcode or store them in memory/code.
- Core flows: look up a member by ID (e.g. `BC-0001`), create a new member, view full roster with delete capability.
- Member attributes: name, Gmail address, role, institution name, current class, address, date of birth, profile photo (photo optional; avatar fallback = first letter of name).
- Role options list now includes: Executive (Student Relationship & Growth), Executive (Social Media), Graphics Designer, Video Editor, Instructor (Edu), Instructor (Skill), plus earlier roles (Member, Mentor, Coordinator, Volunteer).

## Brand personality & voice

- Internal tool tone: clear, functional, professional; friendly confirmation/error messages (UI copy partly in Bengali for the admin).
- "ByteCamp" branding with Lucide icon logos per global instructions.

## Visual design & UX direction

- Next.js App Router + Tailwind + shadcn/ui; production-quality, non-generic layouts expected.
- Dashboard header: "ByteCamp Management" title + logout button.
- Tabs pattern: lookup by member ID, New Member form, All Members roster.
- New Member form: date picker for DOB, textarea/input for address, photo upload with instant preview; photo shows in roster and detail views, with letter-avatar fallback.
- Member lookup result card has a **Print button**: clicking prints only the member info card (print-specific CSS hides the rest of the page — nav, buttons, etc.), including DOB.
- Member IDs: zero-padded codes (`BC-0001`…); display new ID after creation.
- Forms: labeled fields, inline validation, clear error states (e.g., wrong login credentials).
- Avoid extra UI/theme/icon packages beyond template defaults.

## Decisions, constraints & rationale

- Stack: Next.js; Supabase for persistence — members table stores all attributes incl. address and date of birth; photos stored in database/storage and persist across refreshes.
- Supabase connection uses standard env var names; credentials injected in hosted environment (no local `.env`). Never commit or expose keys.
- Login gating is client-side credential check; keep credentials in secure env/config, not in source.
- `"use client"` directive required on hook-using components treated as Server Components.
- Print implemented via targeted print stylesheet scoped to the member detail card.

## Open questions & assumptions

- Single fixed admin account assumed; no multi-user auth, roles, password reset, or session persistence yet.
- Deletion allowed without confirmation/audit — may need confirmation dialog or soft delete.
- Member ID sequence/collision handling on concurrent creation not hardened.
- Edit member flow not yet built — likely future need.
- Photo constraints (size limits, formats, resizing/crop) not yet defined.
- Printed member card layout (paper size, branding on printout) not yet specified.