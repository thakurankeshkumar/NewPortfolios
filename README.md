# Ankesh Portfolio

A modern, content-managed portfolio built with Next.js. The project includes a responsive public portfolio, an authenticated admin studio, MongoDB-backed content, Cloudinary media management, and a polished light/dark admin interface.

## Features

### Public portfolio

- Responsive homepage with featured project storytelling
- Work and case-study pages
- About, Services, Writing, Content, Resume, and Contact pages
- Writing support for published posts and rich content
- Content support for long-form videos, shorts, reels, and posts
- Maintenance mode for temporarily replacing the public site
- SEO metadata, sitemap, and robots routes
- Responsive navigation and mobile layouts

### Admin studio

- Protected admin dashboard
- Project creation, editing, publishing, featuring, and deletion
- Custom project deletion confirmation
- Project cover and gallery media selection
- Writing/post editor with rich text support
- Services, homepage, About, Resume, Content, and Settings editors
- Inbox for contact form messages
- Real-time unread message count updates
- Media library backed by Cloudinary
- Light and dark admin themes
- Responsive sidebar, mobile navigation, cards, forms, dialogs, and tables
- JSON export for settings, projects, posts, media, and related records

### Application safeguards

- JWT-based admin sessions
- Middleware protection for admin pages and admin APIs
- MongoDB connection reuse for development and serverless environments
- Zod validation for project and content API inputs
- Password/code hashing with `bcryptjs`
- HTML sanitization for rich content
- Rate limiting for public contact requests
- Optimistic UI updates with rollback for selected admin operations

## Tech stack

- [Next.js](https://nextjs.org/) 14 App Router
- React 18
- TypeScript
- MongoDB with Mongoose
- Cloudinary
- TipTap
- Zod
- `jose`
- `bcryptjs`
- `sanitize-html`

## Requirements

- Node.js 20 or newer
- npm
- MongoDB database
- Cloudinary account for media uploads

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root. Do not commit this file.

```env
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/portfolio

# Used to sign and validate admin session cookies.
# Use a long random value of at least 32 characters.
JWT_SECRET=replace-with-a-long-random-secret

# Cloudinary server credentials
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Public canonical URL used by sitemap and robots routes
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

For production, set `NEXT_PUBLIC_SITE_URL` to the deployed HTTPS URL and use a new production-only `JWT_SECRET`.

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Build and start production

```bash
npm run build
npm run start
```

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run typecheck` | Run TypeScript without emitting files |

## Project structure

```text
src/
├── app/
│   ├── (site)/                 Public portfolio routes
│   ├── admin/                  Login and protected admin routes
│   ├── api/                    Public and admin API routes
│   ├── globals.css             Public and admin design system
│   ├── layout.tsx              Root layout
│   ├── robots.ts               Robots metadata route
│   └── sitemap.ts              Sitemap route
├── components/                 Shared UI components
├── lib/                        Database, auth, media, settings, and helpers
├── models/                     Mongoose models
└── middleware.ts               Admin route protection
```

## Important routes

### Public

| Route | Purpose |
| --- | --- |
| `/` | Portfolio homepage |
| `/work` | Project index |
| `/work/[slug]` | Project case study |
| `/about` | About page |
| `/services` | Services page |
| `/writing` | Writing index |
| `/writing/[slug]` | Individual post |
| `/content` | Video and content library |
| `/resume` | Resume page |
| `/contact` | Contact form |

### Admin

| Route | Purpose |
| --- | --- |
| `/admin/login` | Admin login |
| `/admin` | Dashboard overview |
| `/admin/projects` | Project library |
| `/admin/writing` | Writing library |
| `/admin/services` | Services editor |
| `/admin/content` | Content editor |
| `/admin/media` | Cloudinary media library |
| `/admin/inbox` | Contact messages |
| `/admin/settings` | Site-wide settings |
| `/admin/security` | Admin security controls |

Admin pages and `/api/admin/*` routes require an authenticated session.

## Content workflow

1. Open the relevant editor under `/admin`.
2. Create or update content.
3. Save the changes as a draft.
4. Add required media and content fields.
5. Publish when the content is ready.
6. Use the public preview or “View live” action to verify the result.

Projects require a cover image, summary, and problem section before they can be published. Featured projects are limited by the project API to keep the homepage focused.

## Media workflow

Media is uploaded and managed through Cloudinary. The admin Media page provides the central library, while project and post editors can open the media picker to select existing assets.

Keep Cloudinary credentials server-side. They must never be exposed through client-side environment variables or committed to the repository.

## Database notes

MongoDB stores:

- Site settings
- Projects and case studies
- Writing posts
- Contact messages
- Media records

The application uses a shared Mongoose connection helper in `src/lib/db.ts`. Configure the database before opening public pages that depend on stored content or using the admin studio.

## Deployment

The application can be deployed to a Node-compatible host such as Vercel or a managed Node.js server.

Before deploying:

1. Configure all production environment variables.
2. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin.
3. Confirm the MongoDB deployment allows connections from the hosting provider.
4. Confirm Cloudinary credentials and upload settings.
5. Use a strong, unique `JWT_SECRET`.
6. Run the production build locally:

   ```bash
   npm run build
   ```

7. Verify admin login, media upload, contact submission, publishing, and maintenance mode after deployment.

## Troubleshooting

### Missing Next.js chunks or stale development output

Do not run `next build` and `next dev` at the same time. If the development server reports a missing generated chunk, stop the server and recreate the development output:

```bash
rm -rf .next
npm run dev
```

### Database connection errors

- Check that `MONGODB_URI` is present and valid.
- Confirm the MongoDB deployment allows the current host IP.
- Check credentials and database permissions.

### Admin authentication errors

- Confirm `JWT_SECRET` is set and has at least 32 characters.
- Restart the server after changing environment variables.
- Clear stale browser cookies if a previous development secret was used.

### Media upload errors

- Confirm all three Cloudinary variables are configured.
- Check Cloudinary account limits and upload permissions.
- Keep uploads within the allowed file and image limits.

## Security

- Never commit `.env.local` or production credentials.
- Rotate `JWT_SECRET` if it has been exposed.
- Use HTTPS in production.
- Keep MongoDB and Cloudinary credentials server-only.
- Review admin access and security settings before sharing the deployment.

## License

This project is private portfolio software. Add a license here if the project is later distributed or open-sourced.
