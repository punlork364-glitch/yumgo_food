# YumGo FastAPI Authentication Backend

## Goal
Create a clean, modular authentication backend for YumGo that works with the existing React `AuthContext` and `authService`. It will provide user registration, login, password hashing, role handling, JWT generation, and CORS configuration.

## User Review Required
[!IMPORTANT]
- The JWT secret (`JWT_SECRET_KEY`) must be set in the `.env` file. You need to provide a secure secret before production use.
- Ensure the PostgreSQL database URL (`DATABASE_URL`) is correctly configured in `.env`.
- If you want to customize token expiration times, update `ACCESS_TOKEN_EXPIRE_MINUTES` and `REFRESH_TOKEN_EXPIRE_DAYS` in `app/core/config.py`.

## Open Questions
- Do you need email verification (sending verification emails) at this stage?
- Should we include a refresh‑token endpoint now, or add it later?
- Any additional user fields required besides `name`, `email`, `password`, and `role`?

## Proposed Changes
---
### Models (`app/models`)
- **`user.py`** – SQLAlchemy model for users with fields: `id`, `email`, `hashed_password`, `name`, `role` (enum: "admin", "staff"), `is_active`, timestamps.
- Update `__init__.py` to export `User`.

---
### Schemas (`app/schemas`)
- **`user.py`** – Pydantic schemas:
  - `UserCreate` (name, email, password, role).
  - `UserRead` (id, email, name, role).
  - `Token` (access_token, token_type).
  - `Login` (email, password).
- Update `__init__.py` to export these schemas.

---
### Services (`app/services`)
- **`auth.py`** – Functions for:
  - `get_password_hash` & `verify_password` (using `passlib.context.CryptContext`).
  - `create_access_token` (using `jose.JWTError`, `jwt.encode`).
  - `authenticate_user` (lookup by email, verify password).
- **`crud.py`** – Helper functions to interact with the DB: `create_user`, `get_user_by_email`.

---
### Routers (`app/routers`)
- **`auth.py`** – FastAPI router with:
  - `POST /auth/register` → uses `UserCreate`, creates user, returns JWT (`Token`).
  - `POST /auth/login` → uses `Login`, authenticates, returns JWT (`Token`).
- Add proper response models and status codes.

---
### Database (`app/database`)
- Ensure `session.py` provides `engine`, `Base`, and `SessionLocal`.
- Add `Base.metadata.create_all(bind=engine)` call in a new `app/db_init.py` (optional for dev).

---
### CORS
- Already configured in `main.py` using `settings.CORS_ORIGINS`. No change needed, just ensure the list includes the React dev URL (`http://localhost:5173`).

---
### Integration Notes for Frontend
- The React `authService` will call `/api/v1/auth/register` and `/api/v1/auth/login`.
- Both endpoints return `{ "access_token": "<jwt>", "token_type": "bearer" }` which matches the existing `LoginResponse`/`RegisterResponse`.
- The JWT payload will contain `sub` (user id), `name`, `email`, and `role`. The `decodeJwt` utility on the frontend can extract these fields for display.

---
## Verification Plan
- **Unit tests** (optional) for password hashing and token creation.
- Run the FastAPI server (`uvicorn app.main:app --reload`).
- Use `curl` or Postman to hit `/api/v1/auth/register` with a payload, ensure a user is created in PostgreSQL and a JWT is returned.
- Use the same JWT in the React app to confirm the header shows the correct user name/email.
- Verify CORS headers allow requests from `http://localhost:5173`.

---
## Automated Tests
- None added automatically; you can run `pytest` after writing tests.

---
## Manual Verification
1. Start backend: `uvicorn app.main:app --reload`.
2. In the browser, open the React app and attempt to register a new user.
3. Confirm the dashboard loads and the header displays the newly registered name/email.
4. Click logout and then login with the same credentials; verify the token works.

---
