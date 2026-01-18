# ContextFlow

**A secure, intelligent, and context-aware workspace tracking application.**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Status](https://img.shields.io/badge/status-active_development-green.svg)

---

## 📖 About The Project

**ContextFlow** is a desktop application designed to help developers and professionals track their work sessions with precision. Unlike generic time trackers, ContextFlow understands your **context**—logging not just time, but the specific applications, windows, and notes associated with your workflow.

This project was developed by **Rachid22D** as an educational initiative to foster logical thinking, master modern web technologies (Electron, React, Django), and solve real-world productivity challenges.

### 🎯 Purpose
- **Skill Development**: Bridging the gap between theory and production-grade software.
- **Problem Solving**: Creating a privacy-first alternative to invasive monitoring tools.
- **Open Source**: Providing a base for others to learn Electron/React integration.

--- 

[Dashboard View](./screenshots/dashboard-preview.png)

--- 
## ✨ Key Features

- **🛡️ Privacy-First Architecture**: Your data is encrypted locally. No cloud spying.
- **🖥️ Active Window Tracking**: Automatically detects and logs the application you are using (e.g., VS Code, Chrome).
- **⏱️ Intelligent Timer**: Tracks duration and detects idle time automatically.
- **🔒 Encrypted Vault**: Securely stores session notes and history using AES encryption.
- **⚡ React-Controlled Engine**: The tracking engine is completely dormant until you explicitly start a session.
- **🎨 Modern UI**: Built with Tailwind CSS, featuring glassmorphism and a dark-mode-first design.

---

## 🛠️ Technology Stack

This project uses a hybrid desktop architecture:

| Component | Technology | Description |
|-----------|------------|-------------|
| **Frontend** | React + TypeScript | UI Logic and State Management (Vite based). |
| **Desktop** | Electron.js | Native OS integration and Active Window monitoring. |
| **Styling** | Tailwind CSS | Utility-first styling with Lucide icons. |
| **Backend** | Django (Python) | Local API server for data persistence and encryption logic. |
| **Database** | SQLite | Lightweight local database for storing encrypted sessions. |

---

## 🔒 Security Profile

Security is a core pillar of ContextFlow:
1.  **Local-Only**: Data resides on your machine.
2.  **Encryption**: Sensitive session data is encrypted before storage.
3.  **Explicit Consent**: Activity tracking **never** runs in the background silently. It starts only when you click "Start Session" and stops immediately upon "Save" or "Discard".

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/Rachid22D/ContextFlow.git
    cd ContextFlow
    ```

2.  **Setup Backend**
    ```bash
    cd backend
    python -m venv venv
    source venv/bin/activate  # or venv\Scripts\activate on Windows
    pip install -r requirements.txt
    python manage.py migrate
    python manage.py runserver
    ```

3.  **Setup Frontend & Electron**
    ```bash
    cd frontend
    npm install
    npm run dev  # Starts React dev server
    # Open a new terminal
    npm run electron # Starts Electron app
    ```

---

## 📅 Roadmap

- [ ] Data visualization charts for weekly/monthly productivity.
- [ ] Export reports (PDF/CSV).
- [ ] Plugin system for extending context detection.

---

## 🤝 Contributing

Contributions are what make the open source community an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.

---

**Built with ❤️ by [Rachid22D](https://github.com/Rachid22D)**
