# Food Panda — Online Food Ordering System

A full-stack food delivery application built with **Django REST Framework** (backend) and **React** (frontend). Browse restaurants, manage a cart, place orders, pay via Razorpay, and use an admin dashboard.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Backend  | Django 5.x, Django REST Framework   |
| Database | SQLite (development)                |
| Frontend | React 18, Redux Toolkit, MUI        |
| Payments | Razorpay (test mode)                |

## Prerequisites

- **Python** 3.10 or higher
- **Node.js** 16+ and **npm** 8+
- ~8 GB RAM recommended

## Project Structure

```
food_panda/
├── Backend/          # Django API
│   ├── manage.py
│   ├── requirements.txt
│   ├── db.sqlite3
│   ├── media/
│   └── food_backend/
├── frontend/         # React app
│   ├── package.json
│   └── .env
└── README.md
```

## Quick Start

### 1. Backend setup

```powershell
cd Backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Apply database migrations
python manage.py migrate

# Optional: create Django superuser for /admin
python manage.py createsuperuser
```

### 2. Frontend setup

```powershell
cd frontend
npm install
```

### 3. Environment

The frontend reads the API URL from `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:8000/api
```

Backend settings are in `Backend/food_backend/settings.py` (SQLite, CORS enabled for local development).

### 4. Run the application

Use **two terminals**:

**Terminal 1 — Backend (port 8000):**

```powershell
cd Backend
.\venv\Scripts\Activate.ps1
python manage.py runserver 8000
```

**Terminal 2 — Frontend (port 3000):**

```powershell
cd frontend
npm start
```

Open **http://localhost:3000** in your browser.

## URLs

| Service            | URL                                      |
|--------------------|------------------------------------------|
| App (React)        | http://localhost:3000                    |
| Admin login (React)| http://localhost:3000/admin/login        |
| Django admin       | http://localhost:8000/admin              |
| API                | http://localhost:8000/api                |
| Swagger docs       | http://localhost:8000/swagger              |

## Admin Access

The React admin panel requires a user with `is_staff` or `is_superuser`.

1. Go to http://localhost:3000/admin/login
2. Sign in with a staff account

To promote an existing user:

```powershell
cd Backend
.\venv\Scripts\Activate.ps1
python manage.py shell -c "from django.contrib.auth.models import User; u=User.objects.get(username='YOUR_USERNAME'); u.is_staff=True; u.is_superuser=True; u.save()"
```

For Django’s built-in admin, use a superuser from `createsuperuser` at http://localhost:8000/admin.

## API Overview

| Method | Endpoint                         | Description        |
|--------|----------------------------------|--------------------|
| POST   | `/api/auth/register/`            | Register           |
| POST   | `/api/auth/login/`               | Login (get token)  |
| GET    | `/api/auth/user/`                | Current user       |
| GET    | `/api/restaurants/`              | List restaurants   |
| GET    | `/api/restaurants/{id}/`         | Restaurant detail  |
| GET/POST | `/api/cart-items/`             | Cart               |
| GET/POST | `/api/orders/`                 | Orders             |
| POST   | `/api/payments/create_payment/`  | Razorpay payment   |

Protected routes use: `Authorization: Token <token>`

## Razorpay (Payments)

1. Create a test account at https://razorpay.com
2. Copy **Test Mode** API keys from the dashboard
3. Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `Backend/food_backend/settings.py`

## Useful Commands

```powershell
# Backend
python manage.py migrate
python manage.py createsuperuser
python manage.py test

# Frontend
npm start          # Development
npm run build      # Production build
npm test           # Run tests
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `npm` not found | Install Node.js LTS and restart the terminal |
| Pillow / ImageField error | `pip uninstall -y Pillow` then `pip install Pillow` |
| Frontend can’t reach API | Ensure backend runs on port **8000** |
| Admin redirects to home | Use `/admin/login`; account must be **staff** |
| `venv` activation blocked (PowerShell) | `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` |
| Port already in use | Stop the other process or change the port in `runserver` |

## Production Notes

- Set `DEBUG = False` and configure `ALLOWED_HOSTS`
- Use PostgreSQL instead of SQLite
- Restrict `CORS_ALLOWED_ORIGINS` to your frontend domain
- Store secrets in environment variables, not in code
- Serve the React build (`npm run build`) via a static file server or CDN
- Use Gunicorn/uWSGI for Django instead of `runserver`

## License

Academic / project use — see project documentation for details.
