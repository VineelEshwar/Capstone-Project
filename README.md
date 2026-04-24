# PM Internship Recommendation Engine - Full Stack Setup

## Overview
This project consists of a FastAPI backend (Python) and a React frontend (Vite) for an AI-powered internship recommendation system.

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.8+** installed
- **Node.js 16+** and npm installed
- **MongoDB** running locally or MongoDB Atlas account

---

## Backend Setup

### 1. Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment
The `.env` file has been created from `.env.example`. Update it if needed:
```env
MONGODB_URL=mongodb://localhost:27017
DEBUG=True
```

For **MongoDB Atlas**, use:
```env
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
```

### 3. Seed Database (First Time Only)
```bash
python seed_data.py
```
This will populate the database with sample internships and data.

### 4. Start Backend Server
```bash
python main.py
```
The API will be available at **http://localhost:8000**

#### Verify Backend is Running
- Visit http://localhost:8000 - Should show welcome message
- Visit http://localhost:8000/docs - Interactive API documentation (Swagger)
- Visit http://localhost:8000/api/health - Health check endpoint

---

## Frontend Setup

### 1. Install Node Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment
The `.env` file has been created with the following configuration:
```env
VITE_API_URL=http://localhost:8000
VITE_USE_MOCK_API=false
```

### 3. Start Frontend Development Server
```bash
npm run dev
```
The frontend will be available at **http://localhost:3000**

---

## 🔗 How They Connect

### API Proxy Configuration
The frontend uses Vite's proxy to forward API requests to the backend:
- Frontend makes requests to `/api/*`
- Vite proxy forwards them to `http://localhost:8000/api/*`
- This avoids CORS issues during development

### CORS Configuration
The backend has CORS enabled to accept requests from any origin during development:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### API Integration
The frontend's `src/utils/api.js` file has been configured to use the real backend:
- `USE_MOCK_API = false` - Now uses real backend instead of mock data
- Axios instance configured with `/api` base URL
- JWT token automatically added to requests via interceptor

---

## 📋 Testing the Integration

### 1. Test Authentication Flow
1. Start both backend and frontend servers
2. Navigate to http://localhost:3000
3. Click "Sign Up" and create an account
4. Login with your credentials
5. Check backend console for database operations

### 2. Test Profile Creation
1. After logging in, complete your profile
2. Upload a resume (optional)
3. Fill in skills, education, and preferences
4. Submit the profile

### 3. Test Recommendations
1. Navigate to Dashboard
2. View AI-generated internship recommendations
3. Check that recommendations are based on your profile

### 4. Test Applications
1. Browse internships
2. Apply to internships
3. View your applications in the Applications page

---

## 🛠️ Troubleshooting

### Backend Issues

**MongoDB Connection Error**
- Ensure MongoDB is running: `mongod` or check MongoDB Atlas connection
- Verify `MONGODB_URL` in `.env` is correct
- Check firewall settings

**Module Not Found**
```bash
pip install -r requirements.txt
```

**Port 8000 Already in Use**
```bash
# Find and kill the process using port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### Frontend Issues

**API Connection Failed**
- Ensure backend is running on http://localhost:8000
- Check browser console for errors
- Verify proxy configuration in `vite.config.js`

**Dependencies Not Found**
```bash
npm install
```

**Port 3000 Already in Use**
```bash
# Vite will automatically suggest an alternative port
# Or kill the process manually
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

## 🔑 Key API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user profile

### Dashboard
- `GET /api/dashboard/stats` - Get overview statistics
- `GET /api/dashboard/recommendations` - Get top 3 recommendations

### Candidates/Profile
- `POST /api/candidates` - Create/update profile
- `POST /api/upload-resume` - Upload and parse resume

### Internships
- `GET /api/internships` - Get all internships (with filters)
- `GET /api/sectors` - Get available sectors
- `GET /api/skills/{sector}` - Get skills for a sector

### Applications
- `GET /api/applications` - Get user's applications
- `POST /api/applications/{internship_id}` - Apply to internship
- `GET /api/gap-analysis/{candidate_id}/{internship_id}` - Get skills gap analysis

---

## 📁 Project Structure

```
Version 2/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── routes.py            # API route handlers
│   ├── models.py            # Pydantic models
│   ├── database.py          # MongoDB configuration
│   ├── auth.py              # JWT authentication
│   ├── recommendation_engine.py  # AI recommendation logic
│   ├── resume_parser.py     # Resume parsing logic
│   ├── seed_data.py         # Database seeding script
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Environment variables
│
└── frontend/
    ├── src/
    │   ├── components/      # React components
    │   ├── pages/           # Page components
    │   ├── context/         # React context (Auth, Profile)
    │   └── utils/
    │       ├── api.js       # API integration (now using real backend)
    │       └── mockApi.js   # Mock API (fallback)
    ├── vite.config.js       # Vite configuration with proxy
    ├── package.json         # Node dependencies
    └── .env                 # Frontend environment variables
```

---

## 🎯 Next Steps

1. **Start Both Servers**: Run backend then frontend
2. **Create an Account**: Test the signup flow
3. **Complete Your Profile**: Add skills and preferences
4. **Explore Recommendations**: See AI-powered matches
5. **Apply to Internships**: Test the full workflow

---

## 🔐 Production Considerations

Before deploying to production:

1. **Security**
   - Change `allow_origins=["*"]` to specific frontend URL
   - Use strong `SECRET_KEY` for JWT
   - Enable HTTPS

2. **Database**
   - Use MongoDB Atlas or managed MongoDB service
   - Set up database backups
   - Add indexes for performance

3. **Environment Variables**
   - Never commit `.env` files
   - Use environment-specific configurations
   - Store secrets securely (AWS Secrets Manager, etc.)

4. **Build Frontend**
   ```bash
   npm run build
   ```
   Serve the `dist` folder with a static file server

---

## 📞 Support

If you encounter issues:
1. Check this README's troubleshooting section
2. Review backend logs in terminal
3. Check browser console for frontend errors
4. Visit http://localhost:8000/docs for API documentation
