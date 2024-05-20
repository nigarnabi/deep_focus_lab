# Security Policy

## Supported Versions

This is a demonstration project. For production use, ensure you:

- Keep all dependencies up to date
- Use strong secrets for `NEXTAUTH_SECRET`
- Enable HTTPS in production
- Secure your database connection
- Validate and sanitize all user inputs

## Reporting a Vulnerability

If you discover a security vulnerability, please email:
nigar.nabi01@gmail.com

Please include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if applicable)

We'll respond as soon as possible.

## Best Practices

- Never commit `.env` files
- Use environment variables for sensitive data
- Implement rate limiting on API endpoints
- Enable CORS appropriately
- Use prepared statements for database queries (Prisma handles this)
- Validate all user input on the server side
