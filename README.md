<div align="center">

<img src="./frontend/public/Alap_Logo.svg" width="120"/>

# Alap

### A Modern Real-Time Chat Platform

**Built with React • Node.js • Express • MongoDB • Socket.IO**

> Fast • Secure • Scalable • Beautiful

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb)](https://mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-RealTime-black?style=for-the-badge&logo=socketdotio)](https://socket.io/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)]()

---

### 🚀 Modern Messaging • Real-Time Communication • MERN Stack

</div>

---

# 📖 Overview

**Alap** is a modern real-time messaging platform built using the **MERN Stack**.

The project is designed to provide a fast, secure, and scalable chatting experience with a clean and responsive interface. It supports private messaging, group conversations, online presence, image sharing, and real-time communication powered by **Socket.IO**.

The goal of this project is to build a production-ready chat application while learning modern full-stack web development.

---

# ✨ Features

## Authentication

- Secure JWT Authentication
- Cookie-based Sessions
- Protected Routes
- User Authentication Status

## Messaging

- 💬 One-to-One Chat
- 👥 Group Chat
- ⚡ Real-Time Messages
- 📷 Image Sharing
- ↩️ Reply to Messages
- 🟢 Online / Offline Users

## User Experience

- 🌙 Dark & Light Theme
- 📱 Fully Responsive UI
- ⚡ Optimistic Updates
- 🔔 Toast Notifications
- 🎨 Modern shadcn/ui Components

---

# 🛠 Tech Stack

## Frontend

- React 19
- Vite
- Tailwind CSS
- shadcn/ui
- Zustand
- React Router
- Axios
- React Hook Form
- Zod
- Socket.IO Client

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- Passport.js
- JWT
- Socket.IO
- Cloudinary

---

# 📂 Project Structure

```text
Alap
│
├── backend
│   ├── src
│   ├── package.json
│   └── ...
│
├── frontend
│   ├── public
│   ├── src
│   ├── package.json
│   └── ...
│
├── README.md
└── .gitignore
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/Debdhwoni777/Alap.git
```

```bash
cd Alap
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create `.env`

```env
PORT=8000

MONGO_URI=

JWT_SECRET=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

FRONTEND_ORIGIN=http://localhost:5173
```

Run Backend

```bash
npm run dev
```

---

## Frontend Setup

```bash
cd frontend
npm install
```

Create `.env`

```env
VITE_API_URL=http://localhost:8000
```

Run Frontend

```bash
npm run dev
```

---

# 📸 Screenshots

> Screenshots coming soon...

---

# 🗺 Future Improvements

- ✅ Authentication
- ✅ Private Chat
- ✅ Group Chat
- ✅ Image Sharing
- ✅ Reply Messages
- ✅ Online Users
- ✅ Dark Mode
- ⏳ Typing Indicator
- ⏳ Read Receipts
- ⏳ Emoji Picker
- ⏳ Voice Messages
- ⏳ Audio Calls
- ⏳ Video Calls
- ⏳ AI Chat Assistant
- ⏳ Push Notifications

---

# 🤝 Contributing

Contributions are welcome.

If you have ideas, improvements, or bug fixes, feel free to open an issue or submit a Pull Request.

---

# 👨‍💻 About the Developer

## Debdhwoni Mondal

**Full Stack MERN Developer**

📍 West Bengal, India 🇮🇳

### Skills

- MERN Stack
- React.js
- Node.js
- Express.js
- MongoDB
- Socket.IO
- Tailwind CSS
- REST APIs

---

# ⭐ Support

If you like this project, please consider giving it a ⭐ on GitHub.

Your support motivates future improvements.

---

# 📄 License

This project is licensed under the MIT License.

---

<div align="center">

## Made with ❤️ by Debdhwoni Mondal

*"Building modern web applications, one project at a time."*

</div>

## Alap E2EE

This version adds browser-side end-to-end encryption for chat text and images using the Web Crypto API.

- Each account generates an ECDH P-256 key pair locally.
- The private key is stored in the browser's IndexedDB and never sent to the backend.
- The public key is uploaded to the backend so recipients can encrypt messages for each participant.
- Messages and images are encrypted in the browser with AES-256-GCM derived from ECDH.
- MongoDB receives ciphertext/envelopes rather than plaintext.
- Socket.IO transports encrypted message objects only.

### Important security limitation

This is an application-level E2EE implementation, not a Signal/WhatsApp-grade audited protocol. The backend still sees metadata such as account IDs, chat IDs and timestamps, and a malicious server could attempt a public-key substitution (MITM) unless users verify key fingerprints out of band. For a production messenger, use an audited protocol/library and add key verification, rotation, multi-device key management and recovery.

### Testing

1. Start the backend and frontend normally.
2. Create/login as User A in one browser/profile.
3. Create/login as User B in another browser/profile.
4. Start a chat and send text and an image.
5. Inspect MongoDB: message `content`/`image` should be encrypted envelopes, not readable plaintext.
6. The recipient browser decrypts the message locally.

If browser storage is cleared, the local private key is lost and previously encrypted messages for that device cannot be recovered.
