# RKGN - Architecture Generator 🚀

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D22.0.0-brightgreen)](https://nodejs.org)
[![React Version](https://img.shields.io/badge/react-19.2.0-blue)](https://reactjs.org)

> **Transform ideas into production-ready code in minutes, not hours.**

RKGN is a powerful AI-enhanced code generation platform that accelerates software development by generating fully functional project templates with customizable architectures, tech stacks, and database schemas.

---

## ✨ Key Features

- 🎨 **Multi-Language Support** - Generate code in JavaScript/TypeScript, Python, Java, PHP, and C#
- 🔧 **Framework Diversity** - Support for Express, NestJS, Django, Spring Boot, Laravel, and ASP.NET Core
- 🗄️ **Database Agnostic** - Compatible with MongoDB, MySQL, PostgreSQL, and SQL Server
- 🤖 **AI-Powered Schema Generation** - Use natural language to define your data models with Google Gemini
- 👁️ **Real-time Code Preview** - Inspect generated code in an integrated Monaco editor before downloading
- 🔐 **Secure Authentication** - Google and GitHub OAuth integration with JWT-based sessions
- 📦 **One-Click Download** - Get your complete project as a ready-to-run ZIP file

--- 

## 🖼️ Fast Describtion

### Landing Page
*Modern glassmorphism design with dark theme*

### Project Wizard
*Step-by-step guided creation process*

### Code Preview
*In-browser IDE powered by Monaco Editor*

---

## 🏗️ Architecture

RKGN uses a **decoupled monolithic architecture** with separate frontend and backend services:

```
┌─────────────────────────────────────────────────────────────┐
│                       Client (React SPA)                     │
│  React Router • MUI • TailwindCSS • Framer Motion           │
└────────────────────────┬────────────────────────────────────┘
                         │ REST API (Axios)
┌────────────────────────┴────────────────────────────────────┐
│                    Server (Express/Node.js)                  │
│  Passport Auth • Code Generator • AI Integration • JSZip    │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   ┌────▼────┐    ┌──────▼──────┐   ┌────▼─────┐
   │ MongoDB │    │ Google      │   │ ImageKit │
   │ Atlas   │    │ Gemini AI   │   │   CDN    │
   └─────────┘    └─────────────┘   └──────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 22.0.0
- **npm** or **yarn**
- **MongoDB** instance (local or MongoDB Atlas)
- **Google Gemini API Key**
- **ImageKit Account** (for avatar uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/omar-abdelrady63/RKGN.git
   cd RKGN
   ```

2. **Install dependencies**
   ```bash
   # Install server dependencies
   cd server
   npm install

   # Install client dependencies
   cd ../client
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   CLIENT_URL=http://localhost:5173
   
   # OAuth credentials (optional)
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GITHUB_CLIENT_ID=your_github_client_id
   GITHUB_CLIENT_SECRET=your_github_client_secret
   
   # AI Integration
   GEMINI_API_KEY=your_gemini_api_key
   
   # ImageKit for avatar uploads
   IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
   IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
   IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
   ```

   Create a `.env` file in the `client` directory:
   ```env
   VITE_API_URL=http://localhost:5000
   VITE_GOOGLE_CLIENT_ID=your_google_client_id
   ```

4. **Run the application**
   ```bash
   # Terminal 1 - Start the backend server
   cd server
   npm run dev

   # Terminal 2 - Start the frontend development server
   cd client
   npm run dev
   ```

5. **Access the application**
   
   Open your browser and navigate to `http://localhost:5173`

---

## 📖 Usage

### Creating Your First Project

1. **Sign Up/Login** - Use Google, GitHub, or email authentication
2. **Start New Project** - Click "Create New Project" from your dashboard
3. **Configure Tech Stack** - Choose your preferred language, framework, and database
4. **Define Data Models** - Either manually create models or use AI to generate them from a description
5. **Review & Generate** - Preview your configuration and generate the project
6. **Download or Preview** - Download the ZIP file or preview the code in the browser

### Supported Tech Stacks

| Language     | Frameworks               | Databases                           |
|--------------|--------------------------|-------------------------------------|
| JavaScript   | Express, NestJS          | MongoDB, MySQL, PostgreSQL          |
| TypeScript   | NestJS                   | MongoDB, MySQL, PostgreSQL          |
| Python       | Django, Django REST      | MongoDB, MySQL, PostgreSQL          |
| Java         | Spring Boot              | MongoDB, MySQL, PostgreSQL          |
| PHP          | Laravel                  | MySQL, PostgreSQL                   |
| C#           | ASP.NET Core             | SQL Server, PostgreSQL, MySQL       |

---

## 📁 Project Structure

```
4MULA/
├── client/                    # React frontend application
│   ├── src/
│   │   ├── assets/           # Static assets (images, icons)
│   │   ├── components/       # Reusable React components
│   │   │   ├── common/       # Generic UI components
│   │   │   ├── layout/       # Layout components (Navbar, Footer)
│   │   │   └── wizard/       # Project wizard steps
│   │   ├── context/          # React Context providers
│   │   ├── pages/            # Page components
│   │   ├── services/         # API service layer
│   │   ├── theme/            # MUI theme configuration
│   │   ├── App.jsx           # Main app component
│   │   └── main.jsx          # Application entry point
│   ├── package.json
│   └── vite.config.js
│
├── server/                    # Express backend application
│   ├── config/               # Configuration files
│   │   ├── db.js             # MongoDB connection
│   │   └── passport.js       # Passport strategies
│   ├── middleware/           # Express middleware
│   │   └── auth.js           # JWT authentication
│   ├── models/               # Mongoose models
│   │   ├── User.js           # User schema
│   │   └── Project.js        # Project schema
│   ├── routes/               # API route handlers
│   │   ├── auth.js           # Authentication routes
│   │   ├── projects.js       # Project CRUD routes
│   │   ├── generate.js       # Code generation routes
│   │   └── user.js           # User management routes
│   ├── services/             # Business logic services
│   │   ├── CodeGenerator.js  # Core code generation logic
│   │   └── ZipService.js     # ZIP file creation
│   ├── templates/            # EJS code templates
│   │   ├── javascript/       # Node.js/Express templates
│   │   ├── typescript/       # NestJS templates
│   │   ├── python/           # Django templates
│   │   ├── java/             # Spring Boot templates
│   │   ├── php/              # Laravel templates
│   │   └── csharp/           # ASP.NET Core templates
│   ├── app.js                # Express app setup
│   └── package.json
│
├── docker-compose.yml         # Docker composition file
├── vercel.json               # Vercel deployment config
├── DOCUMENTATION.md          # Comprehensive technical documentation
└── README.md                 # This file
```

---

## 🔧 API Reference

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with credentials
- `GET /api/auth/google` - Google OAuth login
- `GET /api/auth/github` - GitHub OAuth login
- `GET /api/auth/user` - Get current user

### Projects

- `GET /api/projects` - List all user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get specific project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Code Generation

- `GET /api/generate/:id/download` - Download project ZIP
- `GET /api/generate/:id/preview` - Preview project files

For detailed API documentation, see [DOCUMENTATION.md](./DOCUMENTATION.md).

---

## 🧪 Testing

```bash
# Run backend tests
cd server
npm test

# Run frontend tests (if configured)
cd client
npm test
```

---

## 🚢 Deployment

### Vercel Deployment (Recommended)

**Frontend:**
1. Connect your GitHub repository to Vercel
2. Set root directory to `client`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variables
6. Deploy

**Backend:**
1. Create a new Vercel project
2. Set root directory to `server`
3. Add all required environment variables
4. Deploy

### Docker Deployment

```bash
# Build images
docker build -t rkgn-server ./server
docker build -t rkgn-client ./client

# Run with Docker Compose
docker-compose up -d
```



## 🛠️ Tech Stack


### Frontend
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=react-router&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-%230081CB.svg?style=for-the-badge&logo=mui&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer-black?style=for-the-badge&logo=framer&logoColor=blue)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)

### Backend
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)
![Passport.js](https://img.shields.io/badge/Passport.js-34E27A?style=for-the-badge&logo=passport&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-8E75C2?style=for-the-badge&logo=google-gemini&logoColor=white)


---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Include screenshots for UI changes

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Omar Abdelrady**

- GitHub: [@omar-abdelrady63](https://github.com/omar-abdelrady63)
- Email: [EMAIL_ADDRESS](mailto:[abdelradyomar7@gmail.com])

---

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - UI Framework
- [Express](https://expressjs.com/) - Web Framework
- [MongoDB](https://www.mongodb.com/) - Database
- [Google Gemini](https://ai.google.dev/) - AI Integration
- [Vercel](https://vercel.com/) - Hosting Platform
- [Material-UI](https://mui.com/) - Component Library

---

## 🗺️ Roadmap

- [ ] Add more language support (Go, Rust, Ruby)
- [ ] Implement GraphQL template generation
- [ ] Add microservices architecture templates
- [ ] Integrate with CI/CD pipelines
- [ ] Add code quality and security scanning
- [ ] Support for Docker and Kubernetes configurations
- [ ] Team collaboration features
- [ ] Template marketplace

---

<div align="center">

**Made with ❤️ by the Omar Abdelrady**

[⭐ Star this repo](https://github.com/omar-abdelrady63/RKGN) if you find it helpful!

</div>
