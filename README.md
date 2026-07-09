# 🚀 FlagDeck

> **Production-ready Feature Flag Management Platform inspired by LaunchDarkly**

FlagDeck is a full-stack SaaS application that enables development teams to safely release features using **feature flags**, **gradual rollouts**, **targeting rules**, **role-based access control**, and **deterministic user bucketing**.

Built with **Next.js 14**, **TypeScript**, **Prisma ORM**, **Neon PostgreSQL**, and deployed on **Vercel**.

---

## 🌐 Live Demo

LINK: https://flagdeck.vercel.app/

---

## 📂 GitHub Repository

🔗 https://github.com/akshohini/flagdeck

---

# ✨ Why FlagDeck?

Modern software companies rarely release features to every user at once.

Instead, they gradually roll out new functionality to selected users, regions, or customer plans while monitoring system stability.

FlagDeck simulates a production-grade Feature Flag Management Platform where developers can:

- Safely release new features
- Control rollouts by percentage
- Target specific users
- Manage multiple environments
- Audit every change
- Simulate SDK evaluations

This project demonstrates many of the patterns used by platforms such as **LaunchDarkly**, **ConfigCat**, and **Unleash**.

---

# 🚀 Features

## Feature Management

- Create Feature Flags
- Edit Feature Flags
- Archive Flags
- Environment-specific states
- Staging & Production isolation

---

## Progressive Rollouts

- 0–100% rollout slider
- Deterministic user bucketing
- Same user always receives the same result
- Safe incremental deployments

---

## Targeting Rules

Enable flags for specific users based on:

- Email
- Region
- User ID
- Subscription Plan
- Custom Attributes

Supported operators

- equals
- contains
- ends_with
- in

---

## Role Based Access Control (RBAC)

Three permission levels

| Role | Permissions |
|-------|-------------|
| Admin | Full access |
| Editor | Cannot modify Production |
| Viewer | Read-only |

Permissions are enforced **server-side**, not only through the UI.

---

## Environment Management

Every feature maintains completely independent configurations for

- Staging
- Production

Each environment stores

- Enabled / Disabled
- Rollout %
- Targeting Rules

---

## Audit Logging

Every action is permanently recorded.

Examples

- Flag Created
- Rollout Updated
- Rule Added
- Rule Removed
- Flag Archived
- Environment Changed

Each log stores

- Actor
- Timestamp
- Action
- Metadata

---

## Live Simulator

The simulator allows testing feature evaluation exactly like a production SDK.

Enter

- User ID
- Email
- Region
- Subscription Plan

The simulator immediately displays

- Enabled
- Disabled
- Rule Matched
- Rollout Bucket
- Final Evaluation

---

# 🏗 System Architecture

```
                     Browser
                        │
                        ▼
               Next.js 14 Frontend
                        │
                        ▼
                 API Routes (REST)
                        │
                        ▼
                  Prisma ORM
                        │
                        ▼
              Neon PostgreSQL Database
```

---

# ⚙ Tech Stack

## Frontend

- Next.js 14 (App Router)
- React
- TypeScript
- Tailwind CSS

---

## Backend

- Next.js API Routes
- Prisma ORM

---

## Database

- Neon PostgreSQL

---

## Deployment

- Vercel

---

## Testing

- Vitest

---

# 🧠 How Flag Evaluation Works

The evaluation engine is implemented as a **pure deterministic algorithm**.

Evaluation order:

1. If the flag is disabled → return **false**
2. Check targeting rules
3. If a rule matches → return **true**
4. Otherwise compute deterministic bucket
5. Compare bucket with rollout percentage
6. Return final decision

The same logic powers both

- API SDK
- Simulator

ensuring identical results.

---

# 📂 Project Structure

```
src
│
├── app
│   ├── api
│   ├── dashboard
│   ├── flags
│   ├── simulator
│   └── page.tsx
│
├── components
│   ├── Sidebar
│   ├── TopBar
│   ├── FlagRow
│   ├── AuditFeed
│   └── UI Components
│
├── lib
│   ├── auth
│   ├── evaluate
│   ├── db
│   ├── project
│   └── types
│
prisma
├── schema.prisma
└── seed.ts
```

---

# 🚀 Running Locally

Clone the repository

```bash
git clone https://github.com/akshohini/flagdeck.git
```

Move into project

```bash
cd flagdeck
```

Install dependencies

```bash
npm install
```

Configure environment variables

```
DATABASE_URL=YOUR_NEON_DATABASE_URL
```

Push schema

```bash
npx prisma db push
```

Seed demo data

```bash
npm run db:seed
```

Run development server

```bash
npm run dev
```

Visit

```
http://localhost:3000
```

---

# 🧪 Testing

Run

```bash
npm run test
```

Current coverage includes

- Rule Matching
- Rollout Logic
- Deterministic Bucketing
- Disabled Flag Priority
- Edge Cases
- Bucket Consistency

---

# ✅ Verification

- ✔ TypeScript
- ✔ Prisma ORM
- ✔ Responsive UI
- ✔ PostgreSQL
- ✔ Vercel Deployment
- ✔ Feature Evaluation Engine
- ✔ Role Based Access
- ✔ API Routes
- ✔ Audit Logging

---

# 📈 Future Improvements

- Team Workspaces
- Organizations
- API Tokens
- Client SDK
- Webhooks
- Analytics Dashboard
- A/B Testing
- Percentage Experimentation
- Multi Project Support
- Feature Dependencies

---

# 👨‍💻 Author

**Akshohini Goud**

GitHub

https://github.com/akshohini


---

# ⭐ If you found this project interesting

Give it a ⭐ on GitHub.
