import { withAuth } from 'next-auth/middleware'

export default withAuth({
  pages: {
    signIn: '/login',
  },
})

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/api/workspaces/:path*',
    '/api/projects/:path*',
    '/api/tasks/:path*',
    '/api/sessions/:path*',
    '/api/analytics/:path*',
    '/api/ai/:path*',
  ],
}
