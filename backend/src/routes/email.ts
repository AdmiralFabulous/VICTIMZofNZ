import express from 'express';
import { authenticateUser, AuthRequest } from '../middleware/auth';
import { getFirestore } from '../config/firebase';
import gmailService from '../services/gmail';

const router = express.Router();
const db = getFirestore();

// Get Gmail OAuth URL
router.get('/auth-url', authenticateUser, (req: AuthRequest, res) => {
  try {
    const authUrl = gmailService.getAuthUrl();
    res.json({ authUrl });
  } catch (error) {
    console.error('Error generating auth URL:', error);
    res.status(500).json({ error: 'Failed to generate authorization URL' });
  }
});

// Exchange OAuth code for tokens
router.post('/auth-callback', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const { code } = req.body;
    const userId = req.user!.uid;

    if (!code) {
      return res.status(400).json({ error: 'Authorization code is required' });
    }

    // Exchange code for tokens
    const tokens = await gmailService.getTokenFromCode(code);

    // Store tokens securely in Firestore
    await db.collection('userTokens').doc(userId).set({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiryDate: tokens.expiry_date,
      tokenType: tokens.token_type,
      createdAt: new Date().toISOString()
    });

    res.json({ message: 'Gmail authorization successful' });
  } catch (error) {
    console.error('Error exchanging authorization code:', error);
    res.status(500).json({ error: 'Failed to complete Gmail authorization' });
  }
});

// Fetch emails from Gmail
router.post('/fetch', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const { maxResults = 100, query } = req.body;

    // Get user's access token
    const tokenDoc = await db.collection('userTokens').doc(userId).get();

    if (!tokenDoc.exists) {
      return res.status(401).json({ error: 'Gmail not authorized. Please authorize access first.' });
    }

    const { accessToken } = tokenDoc.data()!;

    // Fetch emails
    const emails = await gmailService.fetchEmails(accessToken, maxResults, query);

    // Store fetched emails
    const batch = db.batch();
    emails.forEach(email => {
      const emailRef = db.collection('fetchedEmails').doc();
      batch.set(emailRef, {
        userId,
        emailId: email.id,
        subject: email.subject,
        from: email.from,
        to: email.to,
        date: email.date,
        snippet: email.snippet,
        body: email.body,
        fetchedAt: new Date().toISOString()
      });
    });

    await batch.commit();

    res.json({
      message: 'Emails fetched successfully',
      count: emails.length,
      emails: emails.map(e => ({
        id: e.id,
        subject: e.subject,
        from: e.from,
        date: e.date,
        snippet: e.snippet
      }))
    });
  } catch (error) {
    console.error('Error fetching emails:', error);
    res.status(500).json({ error: 'Failed to fetch emails' });
  }
});

// Get user's fetched emails
router.get('/list', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const limit = parseInt(req.query.limit as string) || 50;

    const emailsSnapshot = await db.collection('fetchedEmails')
      .where('userId', '==', userId)
      .orderBy('fetchedAt', 'desc')
      .limit(limit)
      .get();

    const emails = emailsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({ emails });
  } catch (error) {
    console.error('Error listing emails:', error);
    res.status(500).json({ error: 'Failed to list emails' });
  }
});

// Delete fetched emails
router.delete('/clear', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;

    const emailsSnapshot = await db.collection('fetchedEmails')
      .where('userId', '==', userId)
      .get();

    const batch = db.batch();
    emailsSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();

    res.json({ message: 'Fetched emails cleared successfully' });
  } catch (error) {
    console.error('Error clearing emails:', error);
    res.status(500).json({ error: 'Failed to clear emails' });
  }
});

export default router;
