# ContextFlow - Backend

The backend of ContextFlow is a robust **Django** application designed to act as a secure local server. It handles authentication, data validation, and the finalized storage of encrypted user sessions.

## 🏗️ Architecture

The backend is organized into modular **Django Apps**, each responsible for a specific domain of the application logic.

### Directory Structure

```
backend/
├── authentication/    # User Identity Management
│   ├── models.py      # User & Profile models
│   └── views.py       # Login/Register endpoints (JWT)
├── vault/             # Secure Data Storage
│   ├── models.py      # Session & ActivityLog models
│   └── encryption.py  # (Optional) Server-side crypto helpers
├── core/              # Shared utilities
└── manage.py          # Django CLI entry point
```

## 🔐 Security & Encryption Model

ContextFlow employs a **local-first encryption strategy**.

1.  **Master Password**: The user's master password is never stored in plain text. It is hashed (Argon2/PBKDF2) for authentication.
2.  **Session Encryption**:
    - When a user saves a session, the frontend encrypts the sensitive content (notes, logs).
    - The backend receives and stores this **ciphertext**.
    - The backend **cannot** read the user's session data; it only acts as a secure persistent store.

## 🗄️ Database Schema

The project uses **SQLite** for portability and ease of local deployment.

### `Vault.Session`
| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Unique identifier. |
| `user` | ForeignKey | Owner of the session. |
| `title` | CharField | Encrypted session title. |
| `encrypted_blob` | TextField | The full encrypted JSON payload (contains logs, notes). |
| `created_at` | DateTime | Timestamp. |

## 🛠️ Development & Setup

1.  **Environment Setup**:
    ```bash
    python -m venv venv
    # Windows
    venv\Scripts\activate
    # Linux/Mac
    source venv/bin/activate
    ```

2.  **Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Database Migration**:
    Initialize the SQLite database schema:
    ```bash
    python manage.py makemigrations
    python manage.py migrate
    ```

4.  **Run Server**:
    ```bash
    python manage.py runserver
    ```
    *API will be available at `http://127.0.0.1:8000/`*
