# Cloudinary Showcase

A full-stack **Next.js 16** application for compressing, managing, and sharing videos and images with **Cloudinary**, **Clerk** authentication, and **PostgreSQL** (Prisma ORM 8). Upload videos, automatically compress them via Cloudinary transformations, browse a gallery with hover previews and download stats, and turn images into ready-to-post social media sizes.

> **Live Demo:** [https://cloudinary-lemon-six.vercel.app](https://cloudinary-lemon-six.vercel.app)  
> Home page: [https://cloudinary-lemon-six.vercel.app/home](https://cloudinary-lemon-six.vercel.app/home)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [High-Level Architecture](#high-level-architecture)
- [Use Case Diagram](#use-case-diagram)
- [Class Diagram](#class-diagram)
- [Entity-Relationship Diagram](#entity-relationship-diagram)
- [Sequence Diagrams](#sequence-diagrams)
  - [1. Authentication & Route Protection](#1-authentication--route-protection)
  - [2. Video Upload & Compression](#2-video-upload--compression)
  - [3. Home Feed & Video Playback](#3-home-feed--video-playback)
  - [4. Social Media Image Creator](#4-social-media-image-creator)
- [Routes & Pages](#routes--pages)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Troubleshooting & Notes](#troubleshooting--notes)

---

## Overview

Cloudinary Showcase demonstrates a production-style media pipeline:

1. **Authenticate** with Clerk. `/social-share` and `/video-upload` require a signed-in user.
2. **Upload** a video (up to 70 MB) or an image through server-side Next.js Route Handlers.
3. **Process** the media with Cloudinary:
   - Videos are uploaded with `quality: auto` and `fetch_format: mp4` for automatic compression.
   - Images are stored in Cloudinary and transformed on-the-fly into social media aspect ratios.
4. **Persist** video metadata (title, description, Cloudinary `publicId`, original/compressed sizes, duration) in PostgreSQL using Prisma ORM 8.
5. **Browse & Share** on `/home` — thumbnails, hover previews, compression percentage, relative upload time, and one-click downloads.

The root path `/` always redirects to `/home` and is never rendered.

---

## Features

- 🔐 **Authentication** — Clerk-powered sign-in / sign-up with protected routes.
- 📹 **Video Upload & Compression** — Upload videos up to 70 MB; Cloudinary compresses them automatically to MP4.
- 🗂️ **Video Gallery** — Responsive card grid with:
  - Auto-generated video thumbnails
  - Hover-to-play 15-second preview clips
  - Original vs. compressed file size
  - Compression percentage
  - Uploaded relative time (`dayjs`)
  - Full-resolution download
- 🖼️ **Social Media Image Creator** — Upload an image and export it in:
  - Instagram Square (1:1)
  - Instagram Portrait (4:5)
  - Twitter Post (16:9)
  - Twitter Header (3:1)
  - Facebook Cover (205:78)
- 🚦 **Route Protection** — Unauthenticated users are redirected to `/sign-in` from protected pages; signed-in users are redirected away from auth pages.
- 🌓 **Modern UI** — Tailwind CSS v4 + DaisyUI components + Lucide icons.
- ⚡ **Next.js 16** — App Router, Cache Components, Partial Prefetching, Turbopack, and Proxy (formerly Middleware).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js `16.5.3` (App Router, Turbopack, Cache Components) |
| UI | React `19.3.1`, Tailwind CSS `4.3.3`, DaisyUI `5.8.3`, Lucide React |
| Auth | Clerk (`@clerk/nextjs` v7) |
| Media | Cloudinary SDK `2.x`, `next-cloudinary` |
| Database | PostgreSQL 15+ (Neon serverless PostgreSQL) |
| ORM | Prisma ORM 8 RC (`@prisma/orm-postgres`) with `contract.prisma` |
| HTTP Client | Axios / Fetch API |
| Utilities | `dayjs`, `filesize` |
| Language | TypeScript 5 |
| Deployment | Vercel |

---

## High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["Browser (Client Components)"]
        Home["/home<br/>Video Gallery"]
        Upload["/video-upload<br/>VideoUploadClient"]
        Share["/social-share<br/>SocialShareClient"]
        Auth["/sign-in & /sign-up<br/>Clerk Components"]
    end

    subgraph Edge["Next.js Edge / Proxy"]
        Proxy["proxy.ts<br/>clerkMiddleware"]
    end

    subgraph Server["Next.js Server (Route Handlers)"]
        VideosAPI["GET /api/videos"]
        VideoUploadAPI["POST /api/video-upload"]
        ImageUploadAPI["POST /api/image-upload"]
        RequireUser["requireUser()<br/>src/cloudinary/auth.ts"]
    end

    subgraph Services["External Services"]
        Clerk["Clerk Auth"]
        Cloudinary["Cloudinary Media CDN<br/>Upload / Transform / Preview"]
        DB[("PostgreSQL<br/>Video table")]
    end

    Home -->|"axios GET"| VideosAPI
    Upload -->|"axios POST"| VideoUploadAPI
    Share -->|"fetch POST"| ImageUploadAPI
    Auth --> Clerk

    Proxy <--> Clerk
    Proxy --> Home
    Proxy --> Upload
    Proxy --> Share
    Proxy --> Auth

    Upload -.->|"server guard"| RequireUser
    Share -.->|"server guard"| RequireUser
    RequireUser <--> Clerk

    VideosAPI --> DB
    VideoUploadAPI --> Clerk
    VideoUploadAPI --> Cloudinary
    VideoUploadAPI --> DB
    ImageUploadAPI --> Clerk
    ImageUploadAPI --> Cloudinary

    Home -->|"next-cloudinary URLs"| Cloudinary
    Share -->|"CldImage"| Cloudinary
```

### Request Lifecycle

1. Every request (except static assets) passes through `proxy.ts`, which runs `clerkMiddleware`.
2. `/` is redirected to `/home`.
3. Unauthenticated requests to `/social-share` or `/video-upload` are redirected to `/sign-in`.
4. Authenticated requests to `/sign-in` or `/sign-up` are redirected to `/home`.
5. Protected Server Component pages also call `requireUser()` as a defense-in-depth check.
6. API routes that mutate data verify the Clerk `userId` and return `401` if missing.

---

## Use Case Diagram

```mermaid
flowchart LR
    Visitor(["👤 Visitor"])
    User(["👤 Authenticated User"])
    Clerk(["🔐 Clerk"])
    Cloudinary(["☁️ Cloudinary"])
    DB[("🗄️ PostgreSQL")]

    subgraph App["Cloudinary Showcase"]
        UC1["View Home / Browse Videos"]
        UC2["Play Hover Preview"]
        UC3["Download Compressed Video"]
        UC4["Sign Up"]
        UC5["Sign In"]
        UC6["Sign Out"]
        UC7["Upload & Compress Video"]
        UC8["Create Social Media Image"]
        UC9["Download Social Image"]
        UC10["View Protected Page"]
    end

    Visitor --> UC1
    Visitor --> UC4
    Visitor --> UC5
    Visitor --> UC10

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10

    UC4 --> Clerk
    UC5 --> Clerk
    UC6 --> Clerk

    UC7 --> Cloudinary
    UC7 --> DB
    UC8 --> Cloudinary
    UC2 --> Cloudinary
    UC3 --> Cloudinary
    UC1 --> DB
```

---

## Class Diagram

```mermaid
classDiagram
    class Video {
        +string id
        +string title
        +string? description
        +string publicId
        +string originalSize
        +string compressedSize
        +number duration
        +Date createdAt
        +Date updatedAt
        +compressionPercentage() number
    }

    class VideoCard {
        +Video video
        +onDownload(url, title) void
        -boolean isHovered
        -boolean previewError
        +getThumbnailUrl(publicId) string
        +getPreviewVideoUrl(publicId) string
        +getFullVideoUrl(publicId) string
        +formatSize(size) string
        +formatDuration(seconds) string
    }

    class VideoUploadClient {
        -File? file
        -string title
        -string description
        -boolean isUploading
        -number MAX_FILE_SIZE
        +handleSubmit(event) Promise~void~
    }

    class SocialShareClient {
        -string? uploadedImage
        -SocialFormats selectedFormat
        -boolean isTransforming
        -boolean isUploading
        +handleFileUpload(event) Promise~void~
        +handleDownload() Promise~void~
    }

    class SocialFormat {
        +number width
        +number height
        +string aspectRatio
    }

    class VideoUploadAPI {
        +POST(request) Promise~Response~
    }

    class ImageUploadAPI {
        +POST(request) Promise~Response~
    }

    class VideosAPI {
        +GET(request) Promise~Response~
    }

    class UploadService {
        +upload(file, params) Promise~CloudinaryResult~
    }

    class AuthService {
        +requireUser() Promise~string~
    }

    class Database {
        +orm.public.Video
    }

    VideoCard --> Video
    VideoUploadClient --> VideoUploadAPI : POST /api/video-upload
    SocialShareClient --> ImageUploadAPI : POST /api/image-upload
    SocialShareClient --> SocialFormat
    VideoUploadClient ..> AuthService : route guarded by
    VideoUploadAPI --> UploadService
    VideoUploadAPI --> Database
    ImageUploadAPI --> UploadService
    VideosAPI --> Database
    AuthService --> Clerk
    UploadService --> Cloudinary
    Database --> Video
```

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    VIDEO {
        text id PK "UUID generated on create"
        text title
        text description "nullable"
        text publicId "Cloudinary public_id"
        text originalSize "bytes as string"
        text compressedSize "bytes as string"
        float8 duration "seconds"
        timestamptz createdAt "default now()"
        timestamptz updatedAt "default now(), updated on change"
    }
```

> **Notes**
> - There is a single database table: `Video` in the `public` schema.
> - Users are managed entirely by Clerk; the database does not store user records.
> - Prisma ORM 8 stores the schema as a contract in `src/prisma/contract.prisma`; the generated `contract.json` and `contract.d.ts` live beside it.

---

## Sequence Diagrams

### 1. Authentication & Route Protection

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant B as Browser
    participant P as proxy.ts (Clerk Middleware)
    participant C as Clerk
    participant S as Next.js Server
    participant DB as PostgreSQL

    U->>B: Visit /
    B->>P: GET /
    P-->>B: 307 Redirect → /home

    B->>P: GET /home
    P->>C: Check session
    C-->>P: signed-out
    P->>S: Allow /home (public)
    S->>DB: GET /api/videos query
    DB-->>S: Video[]
    S-->>B: Home page shell + video data

    U->>B: Visit /video-upload
    B->>P: GET /video-upload
    P->>C: Check session
    C-->>P: no userId
    P-->>B: 307 Redirect → /sign-in

    U->>B: Sign in via Clerk
    B->>C: Authenticate
    C-->>B: Session cookie
    B->>P: GET /video-upload (with cookie)
    P->>C: Check session
    C-->>P: userId present
    P->>S: Continue to protected page
    S->>C: requireUser() → auth()
    C-->>S: userId
    S-->>B: 200 Video Upload page
```

### 2. Video Upload & Compression

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant C as VideoUploadClient
    participant M as proxy.ts
    participant API as POST /api/video-upload
    participant Clerk as Clerk
    participant CLD as Cloudinary
    participant DB as PostgreSQL

    U->>C: Fill title, description, choose video
    C->>C: Validate file exists & size ≤ 70 MB
    C->>M: multipart POST /api/video-upload
    M->>Clerk: Verify session
    Clerk-->>M: signed-in
    M->>API: Forward request
    API->>Clerk: auth()
    Clerk-->>API: userId

    alt Not authenticated
        API-->>C: 401 Unauthorized
    else Cloudinary env missing
        API-->>C: 500 Missing credentials
    else Missing file
        API-->>C: 400 File not found
    else Valid upload
        API->>CLD: upload_stream(file, resource_type=video, quality=auto, fetch_format=mp4)
        CLD-->>API: { public_id, bytes, duration }
        API->>DB: INSERT INTO Video
        DB-->>API: Created Video record
        API-->>C: 200 Video JSON
        C->>C: router.push("/")
        C-->>U: Redirect to / → /home
    end
```

### 3. Home Feed & Video Playback

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant H as Home Page (Client)
    participant API as GET /api/videos
    participant DB as PostgreSQL
    participant CLD as Cloudinary
    participant VC as VideoCard

    U->>H: Open /home
    H->>API: axios GET /api/videos
    API->>DB: SELECT * FROM Video ORDER BY createdAt ASC
    DB-->>API: Video rows
    API-->>H: Video[] JSON
    H->>VC: Render card for each video

    alt Hover preview
        U->>VC: mouseenter
        VC->>CLD: Request preview clip (e_preview, duration_15, 400×225)
        CLD-->>VC: Preview video stream
        VC-->>U: Autoplay muted loop
    else Thumbnail
        VC->>CLD: Request image thumbnail (400×225, jpg, assetType=video)
        CLD-->>VC: Thumbnail image
    end

    U->>VC: Click Download
    VC->>CLD: Request full video URL (1920×1080)
    CLD-->>VC: Video stream
    VC-->>U: Browser downloads `title.mp4`
```

### 4. Social Media Image Creator

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant S as SocialShareClient
    participant API as POST /api/image-upload
    participant Clerk as Clerk
    participant CLD as Cloudinary
    participant UI as CldImage

    U->>S: Choose image file
    S->>API: fetch multipart POST /api/image-upload
    API->>Clerk: auth()
    Clerk-->>API: userId
    API->>CLD: upload_stream(file, folder="video-compressor")
    CLD-->>API: { public_id }
    API-->>S: { publicId }
    S->>S: setUploadedImage(publicId)

    U->>S: Choose social format (e.g. Instagram Square 1:1)
    S->>UI: Render CldImage with width/height/crop/aspectRatio/gravity
    UI->>CLD: On-the-fly transformation request
    CLD-->>UI: Transformed image
    UI-->>S: onLoad → stop spinner

    U->>S: Click Download
    S->>CLD: fetch(image.src) as blob
    CLD-->>S: Image blob
    S-->>U: Download `<format>.png`
```

---

## Routes & Pages

| Route | Type | Access | Description |
| --- | --- | --- | --- |
| `/` | Server page | Public | Redirects to `/home` via `next.config.ts` + `proxy.ts`; page never renders. |
| `/home` | Client page | Public | Video gallery with previews, stats, and downloads. |
| `/sign-in/[[...sign-in]]` | Server page + Clerk | Guest only | Clerk `<SignIn />`; signed-in users are sent to `/home`. |
| `/sign-up/[[...sign-up]]` | Server page + Clerk | Guest only | Clerk `<SignUp />`; signed-in users are sent to `/home`. |
| `/social-share` | Server + Client | Authenticated | Upload image, transform to social media formats, download. |
| `/video-upload` | Server + Client | Authenticated | Upload video with title/description; max 70 MB. |
| `/api/videos` | Route Handler | Public | Returns all videos ordered by `createdAt` ascending. |
| `/api/video-upload` | Route Handler | Authenticated | Uploads video to Cloudinary and stores metadata in PostgreSQL. |
| `/api/image-upload` | Route Handler | Authenticated | Uploads image to Cloudinary and returns `publicId`. |

### Route Protection Flow

```mermaid
flowchart TD
    Start([Incoming Request]) --> Root{Is pathname "/"?}
    Root -- Yes --> HomeRedirect[307 → /home]
    Root -- No --> AuthPage{Is /sign-in or /sign-up?}
    AuthPage -- Yes --> SignedIn{userId exists?}
    SignedIn -- Yes --> HomeRedirect
    SignedIn -- No --> AllowAuth[Allow auth page]
    AuthPage -- No --> Protected{Is /social-share or /video-upload?}
    Protected -- Yes --> HasUser{userId exists?}
    HasUser -- No --> SignInRedirect[307 → /sign-in]
    HasUser -- Yes --> AllowProtected[Allow protected page]
    Protected -- No --> AllowOther[Allow request]
```

---

## API Reference

### `GET /api/videos`

Returns every video in the database, oldest first.

**Response `200 OK`**

```json
[
  {
    "id": "uuid",
    "title": "Demo video",
    "description": "Optional description",
    "publicId": "video-uploads/abc123",
    "originalSize": "12345678",
    "compressedSize": "2345678",
    "duration": 42.5,
    "createdAt": "2026-12-26T10:00:00.000Z",
    "updatedAt": "2026-12-26T10:00:00.000Z"
  }
]
```

**Errors:** `500` — database query failed.

### `POST /api/video-upload`

Multipart form upload. Requires Clerk session.

**Form fields**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `file` | File | Yes | Video file (client enforces ≤ 70 MB) |
| `title` | string | Yes | Video title |
| `description` | string | No | Video description |
| `originalSize` | string | Yes | Original file size in bytes |

**Response `200 OK`** — created `Video` record as JSON.

**Errors**
- `401` — Unauthorized (no Clerk user)
- `400` — File not found
- `500` — Missing Cloudinary credentials or upload/database failure

### `POST /api/image-upload`

Multipart form upload. Requires Clerk session.

**Form fields**

| Field | Type | Required |
| --- | --- | --- |
| `file` | File | Yes |

**Response `200 OK`**

```json
{ "publicId": "video-compressor/abc123" }
```

**Errors**
- `401` — Unauthorized
- `400` — File not found
- `500` — Missing Cloudinary credentials or upload failure

---

## Database Schema

Defined in [`src/prisma/contract.prisma`](src/prisma/contract.prisma):

```prisma
capabilities {
  +postgres18
  +postgresDriver
}

model Video {
  id             String   @id @onCreate(uuid())
  title          String
  description    String?
  publicId       String
  originalSize   String
  compressedSize String
  duration       Float
  createdAt      DateTime @onCreate(now())
  updatedAt      DateTime @onUpdate(now()) @onCreate(now())
}
```

The typed database client is exported from [`src/prisma/db.ts`](src/prisma/db.ts):

```ts
import { db } from "@/src/prisma/db";

const videos = await db.orm.public.Video
  .orderBy((v) => v.createdAt.asc())
  .all();
```

After editing the contract, regenerate the contract artifacts:

```bash
npm run contract:emit
```

---

## Project Structure

```text
cloudinary/
├── app/
│   ├── (app)/
│   │   ├── layout.tsx                 # Sidebar + navbar shell (Client Component)
│   │   ├── home/page.tsx              # Video gallery (Client Component)
│   │   ├── social-share/
│   │   │   ├── page.tsx               # Auth guard + renders client
│   │   │   ├── SocialShareClient.tsx  # Image upload & transform UI
│   │   │   └── loading.tsx
│   │   └── video-upload/
│   │       ├── page.tsx               # Auth guard + renders client
│   │       ├── VideoUploadClient.tsx  # Video upload form
│   │       └── loading.tsx
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   ├── api/
│   │   ├── videos/route.tsx           # GET all videos
│   │   ├── video-upload/route.tsx     # POST upload video + save metadata
│   │   └── image-upload/route.tsx     # POST upload image
│   ├── layout.tsx                     # Root layout + ClerkProvider
│   ├── page.tsx                       # Placeholder for "/" (redirected away)
│   └── globals.css
├── components/
│   └── videoCard.tsx                  # Video card with preview/download
├── src/
│   ├── cloudinary/
│   │   ├── auth.ts                    # requireUser() server guard
│   │   └── upload.ts                  # Cloudinary upload_stream wrapper
│   └── prisma/
│       ├── contract.prisma            # Prisma ORM 8 data contract
│       ├── contract.json              # Generated contract metadata
│       ├── contract.d.ts              # Generated contract types
│       └── db.ts                      # Typed PostgreSQL client
├── types/
│   └── index.ts                       # Shared Video interface
├── migrations/                        # Prisma contract snapshots
├── proxy.ts                           # Clerk middleware + route redirects
├── next.config.ts                     # Next config + "/" redirect
├── prisma.config.ts                   # Prisma ORM config
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 20+ (Node 22 recommended)
- npm
- A [Clerk](https://clerk.com) application (publishable + secret keys)
- A [Cloudinary](https://cloudinary.com) account (cloud name, API key, API secret)
- A PostgreSQL 15+ database (e.g. [Neon](https://neon.tech))

### 1. Clone & Install

```bash
git clone <your-repository-url>
cd cloudinary
npm install
```

### 2. Configure Environment Variables

Copy the example file and fill in the values:

```bash
cp .env.example .env.local
```

Create these variables:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# PostgreSQL (Neon example)
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=verify-full"
```

> Use `sslmode=verify-full` for hosted PostgreSQL to avoid the `pg-connection-string` SSL mode deprecation warning.

### 3. Set Up the Database

Create the `Video` table in your PostgreSQL database according to the contract in `src/prisma/contract.prisma`. If you change the contract, regenerate types/metadata:

```bash
npm run contract:emit
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will be redirected to `/home`.

### 5. Build for Production

```bash
npm run build
npm start
```

---

## Environment Variables

| Variable | Scope | Required | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Client + Server | Yes | Clerk publishable key |
| `CLERK_SECRET_KEY` | Server | Yes | Clerk secret key |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Client + Server | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Server | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Server | Yes | Cloudinary API secret |
| `DATABASE_URL` | Server | Yes | PostgreSQL connection string |

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server (Turbopack) |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run contract:emit` | Regenerate Prisma ORM 8 contract artifacts |

---

## Deployment

The application is deployed on **Vercel**:

🔗 **Live URL:** [https://cloudinary-lemon-six.vercel.app](https://cloudinary-lemon-six.vercel.app)  
🏠 **Home:** [https://cloudinary-lemon-six.vercel.app/home](https://cloudinary-lemon-six.vercel.app/home)

### Deploying Your Own

1. Push the repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Add all environment variables from the [Environment Variables](#environment-variables) table in the Vercel project settings.
4. Add your Vercel domain to the Clerk dashboard (allowed origins) and configure Clerk redirect URLs if needed.
5. Deploy. Vercel automatically runs `npm run build`.

---

## Troubleshooting & Notes

- **`NEXT_REDIRECT` error on `/`** — `/` is redirected in `next.config.ts` and `proxy.ts`; never call `redirect()` in `app/page.tsx` because Next.js 16 with `cacheComponents` surfaces it as an error page.
- **`pg-connection-string` SSL warning** — Use `sslmode=verify-full` in `DATABASE_URL`.
- **401 on upload APIs** — Make sure you are signed in and Clerk keys are configured.
- **"Cloudinary credentials not found"** — Set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
- **Video limit** — The client enforces a 70 MB maximum file size (`MAX_FILE_SIZE` in `VideoUploadClient.tsx`).
- **Prisma ORM 8** — This project uses the Prisma ORM 8 release candidate with `contract.prisma` rather than the classic `schema.prisma` + Prisma Client workflow. See [`prisma-8.md`](prisma-8.md) for details.
