# Platform Audit Report — LearnRoomTutor → Learnroom Rebranding

## Audit Date: November 2026

---

## 1. Existing Project Structure

### Technology Stack
- **Frontend**: Static HTML5 + Bootstrap 3 + jQuery + Owl Carousel
- **CSS System**: Custom `style.css` + `learnroom-tokens.css` (CSS custom properties)
- **Dashboard CSS**: `ready.css` (Kaiadmin/Atlantic template), `demo.css`, `dashboard-responsive.css`
- **Backend**: Node.js + Express + Prisma ORM + PostgreSQL
- **Icons**: Font Awesome 4 (public site), Line Awesome (dashboards)

### File Inventory
| Category | Count | Location |
|----------|-------|----------|
| Public HTML pages | 30 | Root |
| Dashboard HTML pages | 29 | /dashboards/ |
| CSS files | 6 | /css/ + /dashboards/assets/css/ |
| JS files | /js/ |
| Backend source | Node.js/Express | /backend/src/ |

---

## 2. Brand Occurrences Found

### Names to Replace
| Old Name | New Name |
|----------|----------|
| LearnRoomTutor | Learnroom |
| Learnroom | Learnroom |
| LearnRoom | Learnroom |
| learnroom.com | Learnroom |

### CSS Tokens (learnroom-tokens.css)
- `--lr-*` prefix — keep prefix but update brand colours per new identity
- Primary colour `#29ca8e` → retain (green works for Learnroom Nigeria brand)
- Secondary colour `#3f51b5` → retain (indigo accent)

---

## 3. Pages to Retain (all functional, just rebrand)

### Public Site
- index.html — homepage (rebrand + content update for tutoring marketplace focus)
- browse-tutors.html — tutor discovery (core MVP feature)
- tutor-profile.html — tutor detail
- become-a-tutor.html — tutor onboarding
- how-it-works.html, about.html, faq.html, contact.html
- courses.html, course-details.html, course-categories.html
- blog.html, blog-details.html
- pricing-plans.html
- privacy-policy.html, terms-of-service.html, refund-policy.html, cookie-policy.html
- 404.html, coming-soon.html, maintenance.html

### Dashboards
- login.html, register.html, forgot-password.html
- signup-learner.html, signup-tutor.html
- learner.html — parent/learner dashboard
- tutor.html — tutor/trainer dashboard
- admin.html — platform admin
- admin-tutors.html, admin-users.html, admin-reports.html, admin-payouts.html

---

## 4. Content Changes Required for MVP Alignment

### Remove/Downplay (Out of MVP scope per spec)
- AI Tutor section (defer per spec)
- Teacher Copilot (defer)
- Creator Studio (defer — belongs to learnroom.app product)
- "Courses" marketplace (learnroom.app product, not Learnroom)
- Generic "global education ecosystem" messaging

### Add/Emphasise
- Nigeria-first private tutoring marketplace
- Home-based and online tutoring modes
- Parent/guardian family management
- Tutor verification and trust signals
- Scheduling, attendance, progress reports
- School/institution support

---

## 5. What to Preserve
- Design tokens and colour palette
- Bootstrap 3 layout and grid
- Dashboard shell (ready.css / Kaiadmin template)
- Backend routes and Prisma schema structure
- Font families (Muli + Nunito)

---

## 6. Rebranding Implementation Plan

1. Update `learnroom-tokens.css` — add Learnroom brand identity
2. Update all `<title>` tags and meta descriptions
3. Update all navbar brand text and logos
4. Update all footer brand text and copyright
5. Update homepage hero copy to Learnroom positioning
6. Update become-a-tutor page
7. Update dashboard headers
8. Update backend package.json and .env.example
9. Update auth pages (login, register)

---

## 7. Known Limitations / Deferred Items
- Backend is Express/Prisma (spec recommends Next.js/Supabase) — keep as-is per instructions
- AI Tutor, Copilot, Creator Studio — marked as deferred in MVP spec, will be hidden/removed
- Payment flows — referenced in backend but marked as off-platform for MVP pilot
- Camera monitoring — referenced in spec; not present in existing HTML; to be noted as deferred
