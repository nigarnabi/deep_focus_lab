# Deployment Guide

## Prerequisites

- Node.js 18+ runtime environment
- PostgreSQL database
- Domain name (optional)

## Environment Variables

Ensure all required environment variables are set:

```bash
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=<random-secret>
NEXTAUTH_URL=https://yourdomain.com
OPENAI_API_KEY=<your-key>  # Optional
SMTP_HOST=smtp.example.com  # Optional
SMTP_PORT=587  # Optional
SMTP_USER=<your-user>  # Optional
SMTP_PASSWORD=<your-password>  # Optional
EMAIL_FROM=noreply@yourdomain.com  # Optional
```

## Vercel Deployment

1. Push your code to GitHub
2. Import project in Vercel dashboard
3. Configure environment variables
4. Deploy!

Vercel will automatically:
- Build the Next.js application
- Set up the PostgreSQL database (if using Vercel Postgres)
- Configure serverless functions

## Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t deepfocus-lab .
docker run -p 3000:3000 --env-file .env deepfocus-lab
```

## Manual Deployment

1. Build the application:
```bash
npm run build
```

2. Run database migrations:
```bash
npx prisma migrate deploy
```

3. Start the production server:
```bash
npm start
```

## Post-Deployment

1. Test authentication flow
2. Verify database connections
3. Check AI features (if configured)
4. Test email notifications (if configured)
5. Monitor logs for errors

## Database Migrations

When deploying updates with schema changes:

```bash
npx prisma migrate deploy
```

## Troubleshooting

### Build Errors

- Ensure all environment variables are set
- Check Node.js version (18+ required)
- Verify database connectivity

### Runtime Errors

- Check application logs
- Verify environment variables
- Ensure database is accessible
- Check API keys are valid

## Performance Optimization

- Enable Redis for session storage (optional)
- Configure CDN for static assets
- Enable database connection pooling
- Set up caching headers
- Monitor with analytics tools
