# Internal Gmail

A full-featured internal email application built with Django and React.

## Features

- User authentication (register, login, logout)
- Compose and send emails to other users
- Inbox, Sent, Drafts, and Trash folders
- Read/unread status tracking
- Email search functionality
- Responsive design (mobile, tablet, desktop)
- Real-time updates

## Tech Stack

- **Backend**: Django + Django REST Framework
- **Frontend**: React (SPA)
- **Database**: PostgreSQL
- **Containerization**: Docker + Docker Compose

## Getting Started

### Prerequisites

- Docker
- Docker Compose

### Installation

1. Clone the repository

2. Navigate to the project directory:
   ```bash
   cd internalMail
   ```

3. Create environment file for frontend (optional - default values work):
   ```bash
   # Frontend .env file already exists with:
   # VITE_API_URL=/api
   ```
   
   **Note**: The backend environment variables are configured in `docker-compose.yml` and don't require a separate .env file. The default configuration includes:
   - `DATABASE_URL=postgresql://postgres:postgres@db:5432/internalMail`
   - `SECRET_KEY=dev-secret-key-change-in-production`
   - `ALLOWED_HOSTS=localhost,127.0.0.1`
   - `DEBUG=1`

4. Start the application:
   ```bash
   docker compose up --build
   ```

5. Run database migrations (first time only):
   ```bash
   docker compose exec backend python manage.py migrate
   ```

6. Access the application:
   - Frontend: http://localhost:3001
   - Backend API: http://localhost:8001
   - Admin Panel: http://localhost:8001/admin

### Create Superuser

```bash
docker compose exec backend python manage.py createsuperuser
```

## Environment Variables

### Frontend (`frontend/.env`)
Already configured with default values:
```env
VITE_API_URL=/api
```

### Backend
Environment variables are set in `docker-compose.yml`:
- `DEBUG` - Debug mode (1 for development)
- `DATABASE_URL` - PostgreSQL connection string
- `SECRET_KEY` - Django secret key (change in production!)
- `ALLOWED_HOSTS` - Comma-separated list of allowed hosts

**For production**, create a `.env` file in the root directory:
```env
DEBUG=0
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
DATABASE_URL=postgresql://user:password@host:port/dbname
```

## API Endpoints

- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login user
- `POST /api/auth/logout/` - Logout user
- `GET /api/emails/` - List emails
- `POST /api/emails/` - Send email
- `GET /api/emails/{id}/` - Get email detail
- `PATCH /api/emails/{id}/` - Update email (mark as read, move to trash)
- `DELETE /api/emails/{id}/` - Delete email permanently
- `GET /api/users/` - List users (for composing emails)

## Development

### Backend

```bash
cd backend
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm start
```

## License

MIT
