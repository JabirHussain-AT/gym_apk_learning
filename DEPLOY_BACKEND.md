# Deploying the Backend Server

To make your mobile app work for everyone (not just on your personal WiFi), you need to host the backend server online.

## Recommended: Render (Free/Paid)

### 1. Push to GitHub
If your code is not already on GitHub, you need to push it.
- Initialize a git repository if you haven't: `git init`
- Commit your changes: `git add . && git commit -m "Initialize project"`
- Create a repository on [GitHub](https://github.com) and push your code.

### 2. Create a Web Service on Render
1. Visit [dashboard.render.com](https://dashboard.render.com).
2. Click **New +** -> **Web Service**.
3. Connect your GitHub account and select your repository.

### 3. Configure Build and Start Commands
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Region**: Choose the one closest to you (e.g., Singapore or Mumbai if available).

### 4. Set Environment Variables
In the **Environment** tab on Render, add these keys:
- `MONGODB_URI`: Your MongoDB Atlas connection string.
- `JWT_SECRET`: A long random string (e.g., `gym-secret-2026-xyz`).
- `PORT`: `5000` (Render will detect this, but good to be explicit).

### 5. Update Mobile App
Once Render gives you a URL (e.g., `https://my-gym-backend.onrender.com`), you **must** update the mobile app:

1. Open `mobile-app/services/api.ts`.
2. Change the `BASE_URL`:
   ```typescript
   // FROM:
   // const BASE_URL = 'http://192.168.1.34:5000/api/v1';

   // TO:
   const BASE_URL = 'https://your-app-name.onrender.com/api/v1';
   ```

---

> [!IMPORTANT]
> **Database Access**: Make sure your MongoDB Atlas cluster has **Network Access** set to `0.0.0.0/0` (Allow access from everywhere) so Render can connect to it.
