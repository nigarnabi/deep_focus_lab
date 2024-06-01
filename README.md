# DeepFocus Lab

A comprehensive focus session and task management application designed for knowledge workers.

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## ✨ Features

- **Task Management**: Organize work with a lightweight Kanban-style task system
- **Focus Sessions**: Run Pomodoro-style or custom focus sessions with built-in timers
- **Analytics Dashboard**: Track productivity with daily and weekly insights
- **AI Assistant**: Get weekly summaries and daily planning suggestions powered by OpenAI
- **Multi-Workspace Support**: Manage multiple projects across different workspaces
- **Email Notifications**: Receive weekly summaries and streak reminders

## 🚀 Quick Start

### Using Docker (Recommended)

```bash
git clone https://github.com/nigarnabi/deep-focus-lab.git
cd deep_focus_lab
cp .env.example .env
# Edit .env with your configuration
docker-compose up -d
```

### Manual Installation

- Node.js 18+ and npm
- PostgreSQL database
- OpenAI API key (optional, for AI features)
- SMTP credentials (optional, for email notifications)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd deep_focus_lab
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and configure:
- `DATABASE_URL`: Your PostgreSQL connection string
- `NEXTAUTH_SECRET`: Random secret for NextAuth
- `NEXTAUTH_URL`: Your app URL (http://localhost:3000 for dev)
- `OPENAI_API_KEY`: OpenAI API key (optional)
- Email settings (optional)

4. Run database migrations:
```bash
npx prisma migrate dev
```

5. Seed the database with demo data:
```bash
npm run db:seed
```

6. Start the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000)

### Demo Account

After seeding, you can login with:
- Email: `demo@example.com`
- Password: `password123`

## Project Structure

```
deep_focus_lab/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard pages
│   ├── login/            # Authentication pages
│   └── register/
├── components/            # React components
├── lib/                   # Utility functions
│   ├── ai/               # AI integration
│   ├── analytics/        # Analytics calculations
│   └── email/            # Email services
├── prisma/               # Database schema and migrations
│   └── schema.prisma
└── public/               # Static assets
```

## Key Features Documentation

### Workspaces

Workspaces are top-level containers for organizing projects. Each workspace has:
- Members with roles (admin/member)
- Default session duration
- Timezone settings

### Projects

Projects belong to workspaces and contain tasks and sessions:
- Custom colors for visual organization
- Task tracking
- Session history

### Tasks

Tasks support:
- Four statuses: backlog, todo, in-progress, done
- Three priority levels: low, medium, high
- Due dates and time estimates
- Custom labels

### Focus Sessions

Sessions track focused work time:
- Start/stop/pause functionality
- Link to specific tasks
- Automatic time tracking
- Tags for categorization

### Analytics

View productivity metrics:
- Daily and weekly views
- Time breakdown by project
- Session completion rates
- Visual charts and graphs

### AI Features

AI-powered insights (requires OpenAI API key):
- Weekly productivity summaries
- Daily task prioritization suggestions
- Personalized recommendations

## Development

### Database Management

```bash
# Create a new migration
npx prisma migrate dev --name description

# Reset database
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio
```

### Building for Production

```bash
npm run build
npm start
```

## Contributing

This is a demonstration project. Feel free to fork and customize for your needs!

## License

MIT License - feel free to use this code for your own projects.
