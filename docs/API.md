# API Documentation

## Authentication

All API endpoints except `/api/auth/*` and `/api/register` require authentication.

Authentication is handled via NextAuth.js sessions.

## Endpoints

### Workspaces

#### GET /api/workspaces
Get all workspaces for the current user.

**Response:**
```json
{
  "workspaces": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "timezone": "string",
      "defaultSessionMinutes": "number",
      "members": [],
      "_count": { "projects": "number" }
    }
  ]
}
```

#### POST /api/workspaces
Create a new workspace.

**Request:**
```json
{
  "name": "string",
  "description": "string (optional)",
  "timezone": "string (default: UTC)",
  "defaultSessionMinutes": "number (default: 25)"
}
```

### Projects

#### GET /api/projects?workspaceId={id}
Get all projects in a workspace.

#### POST /api/projects
Create a new project.

**Request:**
```json
{
  "name": "string",
  "description": "string (optional)",
  "color": "string (hex color, default: #3B82F6)",
  "workspaceId": "string"
}
```

### Tasks

#### GET /api/tasks?projectId={id}&status={status}
Get tasks for a project, optionally filtered by status.

#### POST /api/tasks
Create a new task.

**Request:**
```json
{
  "title": "string",
  "description": "string (optional)",
  "projectId": "string",
  "priority": "low | medium | high",
  "status": "backlog | todo | in-progress | done",
  "dueDate": "ISO date string (optional)",
  "estimateMinutes": "number (optional)",
  "labels": "string[]"
}
```

#### PATCH /api/tasks/[id]
Update a task.

#### DELETE /api/tasks/[id]
Delete a task.

### Sessions

#### GET /api/sessions?projectId={id}&startDate={date}&endDate={date}
Get focus sessions, optionally filtered.

#### POST /api/sessions
Start a new focus session.

**Request:**
```json
{
  "projectId": "string",
  "taskId": "string (optional)",
  "plannedDurationMinutes": "number",
  "type": "focus | break",
  "tags": "string[]"
}
```

#### PATCH /api/sessions/[id]
Stop or update a session.

**Request:**
```json
{
  "endTime": "ISO date string",
  "actualDurationMinutes": "number",
  "notes": "string (optional)",
  "status": "in-progress | completed | abandoned"
}
```

### Analytics

#### GET /api/analytics?type={daily|weekly}&date={ISO date}
Get analytics for daily or weekly view.

**Response (weekly):**
```json
{
  "startDate": "ISO date",
  "endDate": "ISO date",
  "totalMinutes": "number",
  "sessionCount": "number",
  "dailyBreakdown": [
    {
      "date": "ISO date",
      "totalMinutes": "number",
      "sessionCount": "number"
    }
  ],
  "projectBreakdown": [
    {
      "project": { "id": "string", "name": "string", "color": "string" },
      "minutes": "number",
      "sessionCount": "number"
    }
  ]
}
```

### AI

#### POST /api/ai
Generate AI-powered insights.

**Request:**
```json
{
  "type": "weekly-summary | daily-plan"
}
```

**Response:**
```json
{
  "summary": "string"  // or "plan": "string"
}
```

## Error Responses

All endpoints return errors in the following format:

```json
{
  "error": "Error message",
  "details": {} // Optional additional details
}
```

Common status codes:
- `400` - Bad request (invalid input)
- `401` - Unauthorized (not logged in)
- `403` - Forbidden (insufficient permissions)
- `404` - Not found
- `500` - Internal server error
