# VICTIMZofNZ - Systemic Abuse Accountability Platform

A platform for victims of systemic abuse in New Zealand to share their stories, identify perpetrators from government agencies, and create accountability through transparency.

## Purpose

This platform enables victims to:
- Authenticate securely using Firebase OAuth
- Analyze their email correspondence to document abuse
- Use AI (BERT) to identify government departments and agents involved
- Publicly share their stories to raise awareness
- Search a directory of perpetrators and departments

## Features

- **Secure Authentication**: Firebase OAuth integration
- **Email Analysis**: Gmail API integration to crawl and analyze correspondence
- **AI-Powered Entity Extraction**: BERT model identifies:
  - Government departments (Police, Corrections, Ministries)
  - Individual agents/officers
  - Patterns of systemic abuse
- **Public Story Directory**: Searchable database of documented abuse cases
- **Perpetrator Database**: Directory of government agents and departments with documented abuse
- **Privacy Controls**: Victims control what information is shared

## Technology Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **NLP**: Transformers.js (BERT) for entity recognition
- **Email**: Gmail API

## Installation

```bash
# Install all dependencies
npm run install:all

# Set up environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Configure Firebase credentials
# Add your Firebase config to backend/.env and frontend/.env
```

## Configuration

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Authentication (Google OAuth)
3. Create a Firestore database
4. Download service account credentials
5. Enable Gmail API in Google Cloud Console
6. Configure OAuth consent screen

## Running the Application

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

## Legal Notice

This platform is designed to:
- Promote transparency and accountability in government
- Provide a voice for victims of systemic abuse
- Document patterns of harm by public institutions
- Enable protected speech and whistleblowing

Users are responsible for the accuracy of their submissions. This platform does not verify claims but provides a space for victims to share their experiences.

## Privacy & Security

- All data is encrypted
- Victims control their privacy settings
- Email access requires explicit OAuth consent
- Personal information is protected by default

## Support

This is a community-driven platform for victims seeking accountability and justice.

## License

MIT License - This platform is open source to ensure transparency and community oversight.
