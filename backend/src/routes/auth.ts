import express from 'express';
import { getFirestore } from '../config/firebase';
import { authenticateUser, AuthRequest } from '../middleware/auth';

const router = express.Router();
const db = getFirestore();

// Get current user profile
router.get('/profile', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;

    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      // Create new user profile
      const newUser = {
        uid: userId,
        email: req.user!.email,
        name: req.user!.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        storiesCount: 0,
        isPublic: false
      };

      await db.collection('users').doc(userId).set(newUser);

      return res.json({ user: newUser });
    }

    res.json({ user: userDoc.data() });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// Update user profile
router.put('/profile', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const { name, bio, isPublic, showEmail } = req.body;

    const updates: any = {
      updatedAt: new Date().toISOString()
    };

    if (name !== undefined) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (isPublic !== undefined) updates.isPublic = isPublic;
    if (showEmail !== undefined) updates.showEmail = showEmail;

    await db.collection('users').doc(userId).update(updates);

    const updatedDoc = await db.collection('users').doc(userId).get();

    res.json({ user: updatedDoc.data() });
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({ error: 'Failed to update user profile' });
  }
});

// Delete user account
router.delete('/account', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;

    // Delete user stories
    const storiesSnapshot = await db.collection('stories')
      .where('userId', '==', userId)
      .get();

    const batch = db.batch();
    storiesSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    // Delete user profile
    batch.delete(db.collection('users').doc(userId));

    await batch.commit();

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

export default router;
