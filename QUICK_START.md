# Quick Start Guide

## ⚡ 30-Second Project Verification

### 1️⃣ Verify Build Works (Run this first):

```bash
npm run build
```

✅ **Expected**: No errors, files appear in `dist/` folder

### 2️⃣ Start the Database:

```bash
# Using Docker (easiest)
docker-compose up -d

# OR manually start PostgreSQL
# Ensure DB credentials match .env file
```

### 3️⃣ Run the Server:

```bash
npm start
```

✅ **Expected Output in Console:**

```
✓ Server is running in production mode on port 3000
✓ Database connection established to "store_front" successfully
```

### 4️⃣ Test It Works:

Open your browser or terminal and test the health endpoint:

```bash
curl http://localhost:3000/
```

✅ **Expected Response:**

```json
{
  "status": "API is running",
  "timestamp": "2025-12-06T19:05:20.000Z"
}
```

---

## 📋 What "Working Correctly" Means

Your project is working correctly when:

✅ **Build**: `npm run build` completes with NO errors
✅ **Server Starts**: Console shows "Server is running" message  
✅ **Database Connects**: Console shows connection success message
✅ **Health Check**: `curl http://localhost:3000/` returns valid JSON
✅ **Register User**: POST to `/api/users/register` returns JWT token
✅ **Login Works**: POST to `/api/users/login` returns JWT token
✅ **Protected Routes**: GET to `/api/users` with token header works
✅ **Get Products**: GET to `/api/products` returns product list

---

## 🔍 Key Files to Check

| File               | Purpose                 | Status        |
| ------------------ | ----------------------- | ------------- |
| `src/server.ts`    | Main entry point        | ✅ Refactored |
| `src/models/`      | Database models         | ✅ Refactored |
| `src/controllers/` | Request handlers        | ✅ Refactored |
| `src/routes/`      | API endpoints           | ✅ Refactored |
| `package.json`     | Author: "Hasan Qarmash" | ✅ Updated    |
| `dist/`            | Compiled JavaScript     | ✅ Generated  |

---

## 🐛 If Something Doesn't Work

### Common Problems & Solutions:

| Error                      | Solution                           |
| -------------------------- | ---------------------------------- |
| `Cannot find module 'pg'`  | Run `npm install`                  |
| `Port 3000 already in use` | Change PORT in `.env`              |
| `ECONNREFUSED postgres`    | Start PostgreSQL database          |
| `JWT verification failed`  | Check JWT_SECRET in `.env`         |
| `TypeScript errors`        | Run `npm run build` to see details |

---

## 🎯 For Submission

Everything needed for submission is in this folder:

✅ Refactored source code
✅ Build configuration (TypeScript)
✅ Dependencies (package.json/package-lock.json)
✅ Environment setup (.env.example)
✅ Database migrations (initdb/, migrations/)
✅ Tests (src/tests/)
✅ README & Documentation

**Ready to push/submit!** 🚀
