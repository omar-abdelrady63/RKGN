# RKGN - MERN Stack Project Generator
RKGN is a powerful MERN stack project generator designed to accelerate development by providing boilerplate code, authentication, and deployment configurations out of the box.

## 🚀 Tech Stack

### Frontend
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![MUI](https://img.shields.io/badge/MUI-007FFF?style=for-the-badge&logo=mui&logoColor=white)
![Monaco Editor](https://img.shields.io/badge/Monaco%20Editor-1E1E1E?style=for-the-badge&logo=visual-studio-code&logoColor=007ACC)

### Backend
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)
![Passport](https://img.shields.io/badge/Passport-34E27A?style=for-the-badge&logo=passport&logoColor=white)
![ImageKit](https://img.shields.io/badge/ImageKit-0055FF?style=for-the-badge&logo=imagekit&logoColor=white)

### Devops & Tools
![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

## 🛠️ Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/omar-abdelrady63/RKGN.git
    cd RKGN
    ```

2.  **Install Client Dependencies**
    ```bash
    cd client
    npm install
    ```

3.  **Install Server Dependencies**
    ```bash
    cd ../server
    npm install
    ```

## ⚙️ Configuration

Create a `.env` file in the `server` directory and add your environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
```

## 🏃‍♂️ Usage

### Development

Run both client and server concurrently (if configured) or in separate terminals.

**Client:**
```bash
cd client
npm run dev
```

**Server:**
```bash
cd server
npm run dev
```

### Production Build

**Client:**
```bash
cd client
npm run build
```

**Server:**
```bash
cd server
npm start
```

## 📦 Deployment

This project is configured for easy deployment on [Vercel](https://vercel.com).

1.  Push your code to a GitHub repository.
2.  Import the project into Vercel.
3.  Vercel should automatically detect the settings based on the `vercel.json` files included.
4.  Add your environment variables in the Vercel dashboard.

## 📄 License

This project is licensed under the MIT License.
