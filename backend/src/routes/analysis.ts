import express from 'express';
import { authenticateUser, AuthRequest } from '../middleware/auth';
import { getFirestore } from '../config/firebase';
import nlpService from '../services/nlp';

const router = express.Router();
const db = getFirestore();

// Analyze user's fetched emails
router.post('/analyze-emails', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const { emailIds } = req.body;

    // Get user's emails
    let emailsQuery = db.collection('fetchedEmails').where('userId', '==', userId);

    if (emailIds && Array.isArray(emailIds) && emailIds.length > 0) {
      // Analyze specific emails
      emailsQuery = emailsQuery.where('__name__', 'in', emailIds.slice(0, 10));
    }

    const emailsSnapshot = await emailsQuery.limit(100).get();

    if (emailsSnapshot.empty) {
      return res.status(404).json({ error: 'No emails found to analyze' });
    }

    // Prepare emails for analysis
    const emails = emailsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        subject: data.subject,
        date: data.date,
        content: `Subject: ${data.subject}\nFrom: ${data.from}\nDate: ${data.date}\n\n${data.body}`
      };
    });

    // Perform batch analysis
    const analysisResult = await nlpService.analyzeBatch(emails);

    // Store analysis results
    const analysisRef = db.collection('analyses').doc();
    await analysisRef.set({
      userId,
      createdAt: new Date().toISOString(),
      emailCount: analysisResult.totalEmailsAnalyzed,
      departmentSummary: analysisResult.departmentSummary,
      agentSummary: analysisResult.agentSummary,
      emailAnalyses: analysisResult.emailAnalyses.map(e => ({
        emailId: e.emailId,
        subject: e.subject,
        date: e.date,
        departmentsFound: e.analysis.governmentDepartments.length,
        agentsFound: e.analysis.identifiedAgents.length
      }))
    });

    res.json({
      analysisId: analysisRef.id,
      result: analysisResult
    });
  } catch (error) {
    console.error('Error analyzing emails:', error);
    res.status(500).json({ error: 'Failed to analyze emails' });
  }
});

// Get user's analysis history
router.get('/history', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;

    const analysesSnapshot = await db.collection('analyses')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    const analyses = analysesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({ analyses });
  } catch (error) {
    console.error('Error fetching analysis history:', error);
    res.status(500).json({ error: 'Failed to fetch analysis history' });
  }
});

// Get specific analysis result
router.get('/:analysisId', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const { analysisId } = req.params;

    const analysisDoc = await db.collection('analyses').doc(analysisId).get();

    if (!analysisDoc.exists) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    const analysis = analysisDoc.data();

    // Verify ownership
    if (analysis!.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ analysis: { id: analysisDoc.id, ...analysis } });
  } catch (error) {
    console.error('Error fetching analysis:', error);
    res.status(500).json({ error: 'Failed to fetch analysis' });
  }
});

export default router;
