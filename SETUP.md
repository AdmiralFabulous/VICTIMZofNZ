# VICTIMZofNZ - Setup Guide

This guide will help you set up and run the VICTIMZofNZ platform locally or deploy it to production.

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Firebase account
- Google Cloud Platform account (for Gmail API)

## Step 1: Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd VICTIMZofNZ

# Install all dependencies
npm run install:all
```

## Step 2: Firebase Setup

### Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project"
3. Follow the setup wizard
4. Enable Google Analytics (optional)

### Enable Authentication

1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Enable "Google" as a sign-in provider
4. Configure the OAuth consent screen

### Create Firestore Database

1. In Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Start in **production mode** (we'll set rules later)
4. Choose your region (preferably close to New Zealand)

### Get Service Account Credentials

1. In Firebase Console, go to "Project settings" (gear icon)
2. Go to "Service accounts" tab
3. Click "Generate new private key"
4. Download the JSON file (keep it secure!)

### Get Web App Credentials

1. In Firebase Console, go to "Project settings"
2. Scroll down to "Your apps"
3. Click the web icon (</>)
4. Register your app
5. Copy the Firebase config object

## Step 3: Google Cloud Platform Setup

### Enable Gmail API

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your Firebase project (or create a new one)
3. Go to "APIs & Services" > "Library"
4. Search for "Gmail API"
5. Click "Enable"

### Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Choose "Web application"
4. Add authorized redirect URIs:
   - `http://localhost:3000/auth/callback` (for development)
   - Your production domain callback URL
5. Save and copy the Client ID and Client Secret

### Configure OAuth Consent Screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type
3. Fill in the required information
4. Add scopes:
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
5. Add test users during development
6. Submit for verification for production

## Step 4: Configure Environment Variables

### Backend Configuration

Create `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
PORT=3001
NODE_ENV=development

# Firebase Configuration (from service account JSON)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Private-Key-Here\n-----END PRIVATE KEY-----\n"

# Google OAuth & Gmail API (from OAuth credentials)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/callback

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Frontend Configuration

Create `frontend/.env`:

```bash
cp frontend/.env.example frontend/.env
```

Edit `frontend/.env`:

```env
# Firebase Configuration (from web app config)
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef1234567890

# API Configuration
VITE_API_URL=http://localhost:3001
```

## Step 5: Set Up Firestore Security Rules

In Firebase Console, go to Firestore Database > Rules and add:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth.uid == userId;
    }

    // Stories collection
    match /stories/{storyId} {
      allow read: if resource.data.isPublic == true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.userId;
    }

    // Department and agent indexes
    match /departmentIndex/{departmentId} {
      allow read: if true;
      allow write: if false; // Only backend can write
    }

    match /agentIndex/{agentId} {
      allow read: if true;
      allow write: if false; // Only backend can write
    }

    // User tokens (Gmail OAuth)
    match /userTokens/{userId} {
      allow read, write: if request.auth.uid == userId;
    }

    // Fetched emails
    match /fetchedEmails/{emailId} {
      allow read, write: if request.auth.uid == resource.data.userId;
    }

    // Analyses
    match /analyses/{analysisId} {
      allow read, write: if request.auth.uid == resource.data.userId;
    }
  }
}
```

## Step 6: Run the Application

### Development Mode

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Or use the root command to run both:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Step 7: Test the Application

1. Open http://localhost:3000
2. Click "Sign In" and authenticate with Google
3. Go to Dashboard
4. Test email analysis (requires Gmail authorization)
5. Create a test story
6. Browse the directory

## Production Deployment

### Option 1: Docker Deployment

```bash
# Build Docker images
docker-compose build

# Run containers
docker-compose up -d
```

### Option 2: Cloud Deployment

#### Frontend (Vercel/Netlify)

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. Deploy the `frontend/dist` folder to Vercel or Netlify

3. Set environment variables in your hosting platform

#### Backend (Google Cloud Run, AWS, Heroku)

1. Build the backend:
   ```bash
   cd backend
   npm run build
   ```

2. Deploy to your preferred platform

3. Set environment variables

4. Ensure the backend is accessible from your frontend domain

### Environment Variables for Production

Update these values for production:

**Backend:**
- `NODE_ENV=production`
- `FRONTEND_URL=https://your-domain.com`
- `GOOGLE_REDIRECT_URI=https://your-domain.com/auth/callback`

**Frontend:**
- `VITE_API_URL=https://your-api-domain.com`

## Troubleshooting

### Gmail API not working

- Ensure Gmail API is enabled in Google Cloud Console
- Check OAuth redirect URIs match your configuration
- Verify OAuth consent screen is configured correctly
- Add test users during development

### Firebase authentication errors

- Verify Firebase config in frontend `.env`
- Check that Google sign-in is enabled in Firebase Console
- Ensure API keys are correct

### BERT model loading issues

- First load may take time as models are downloaded
- Ensure sufficient memory (at least 2GB RAM)
- Check internet connectivity for model downloads

### CORS errors

- Verify `FRONTEND_URL` in backend `.env` matches your frontend URL
- Check that both frontend and backend are running

## Security Checklist

- [ ] Never commit `.env` files to version control
- [ ] Use strong, unique API keys for production
- [ ] Enable Firebase App Check for production
- [ ] Set up proper Firestore security rules
- [ ] Use HTTPS in production
- [ ] Regularly rotate OAuth credentials
- [ ] Monitor for suspicious activity
- [ ] Implement rate limiting in production
- [ ] Regular security audits

## Support

For issues or questions:
- Check the README.md
- Review this setup guide
- Check Firebase and Google Cloud documentation
- Open an issue in the repository

## License

MIT License - See LICENSE file for details
