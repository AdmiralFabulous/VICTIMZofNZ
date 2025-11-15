import express from 'express';
import { authenticateUser, AuthRequest } from '../middleware/auth';
import { getFirestore } from '../config/firebase';

const router = express.Router();
const db = getFirestore();

// Create a new story
router.post('/', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const {
      title,
      content,
      departments,
      agents,
      dateRange,
      isAnonymous = false,
      tags = []
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    // Get user info
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();

    const story = {
      userId,
      authorName: isAnonymous ? 'Anonymous' : (userData?.name || 'Anonymous'),
      authorEmail: isAnonymous ? null : (userData?.showEmail ? userData?.email : null),
      title,
      content,
      departments: departments || [],
      agents: agents || [],
      dateRange: dateRange || null,
      isAnonymous,
      tags,
      isPublic: true,
      viewCount: 0,
      supportCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const storyRef = await db.collection('stories').add(story);

    // Update user's story count
    await db.collection('users').doc(userId).update({
      storiesCount: (userData?.storiesCount || 0) + 1
    });

    // Index departments and agents
    await indexDepartments(storyRef.id, departments || []);
    await indexAgents(storyRef.id, agents || []);

    res.status(201).json({
      message: 'Story published successfully',
      storyId: storyRef.id,
      story: { id: storyRef.id, ...story }
    });
  } catch (error) {
    console.error('Error creating story:', error);
    res.status(500).json({ error: 'Failed to create story' });
  }
});

// Get public stories
router.get('/public', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);
    const offset = (page - 1) * limit;

    let query = db.collection('stories')
      .where('isPublic', '==', true)
      .orderBy('createdAt', 'desc');

    // Apply filters
    if (req.query.department) {
      query = query.where('departments', 'array-contains', req.query.department);
    }

    if (req.query.tag) {
      query = query.where('tags', 'array-contains', req.query.tag);
    }

    const snapshot = await query.limit(limit).offset(offset).get();

    const stories = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({
      stories,
      page,
      limit,
      hasMore: stories.length === limit
    });
  } catch (error) {
    console.error('Error fetching public stories:', error);
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
});

// Get specific story
router.get('/:storyId', async (req, res) => {
  try {
    const { storyId } = req.params;

    const storyDoc = await db.collection('stories').doc(storyId).get();

    if (!storyDoc.exists) {
      return res.status(404).json({ error: 'Story not found' });
    }

    const story = storyDoc.data();

    if (!story!.isPublic) {
      return res.status(403).json({ error: 'This story is not public' });
    }

    // Increment view count
    await db.collection('stories').doc(storyId).update({
      viewCount: (story!.viewCount || 0) + 1
    });

    res.json({ story: { id: storyDoc.id, ...story } });
  } catch (error) {
    console.error('Error fetching story:', error);
    res.status(500).json({ error: 'Failed to fetch story' });
  }
});

// Get user's own stories
router.get('/user/me', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;

    const storiesSnapshot = await db.collection('stories')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    const stories = storiesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json({ stories });
  } catch (error) {
    console.error('Error fetching user stories:', error);
    res.status(500).json({ error: 'Failed to fetch your stories' });
  }
});

// Update story
router.put('/:storyId', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const { storyId } = req.params;

    const storyDoc = await db.collection('stories').doc(storyId).get();

    if (!storyDoc.exists) {
      return res.status(404).json({ error: 'Story not found' });
    }

    const story = storyDoc.data();

    if (story!.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { title, content, departments, agents, tags, isPublic } = req.body;

    const updates: any = {
      updatedAt: new Date().toISOString()
    };

    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (departments !== undefined) updates.departments = departments;
    if (agents !== undefined) updates.agents = agents;
    if (tags !== undefined) updates.tags = tags;
    if (isPublic !== undefined) updates.isPublic = isPublic;

    await db.collection('stories').doc(storyId).update(updates);

    // Re-index if departments or agents changed
    if (departments !== undefined) {
      await indexDepartments(storyId, departments);
    }
    if (agents !== undefined) {
      await indexAgents(storyId, agents);
    }

    res.json({ message: 'Story updated successfully' });
  } catch (error) {
    console.error('Error updating story:', error);
    res.status(500).json({ error: 'Failed to update story' });
  }
});

// Delete story
router.delete('/:storyId', authenticateUser, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const { storyId } = req.params;

    const storyDoc = await db.collection('stories').doc(storyId).get();

    if (!storyDoc.exists) {
      return res.status(404).json({ error: 'Story not found' });
    }

    const story = storyDoc.data();

    if (story!.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await db.collection('stories').doc(storyId).delete();

    // Update user's story count
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();

    await db.collection('users').doc(userId).update({
      storiesCount: Math.max((userData?.storiesCount || 1) - 1, 0)
    });

    res.json({ message: 'Story deleted successfully' });
  } catch (error) {
    console.error('Error deleting story:', error);
    res.status(500).json({ error: 'Failed to delete story' });
  }
});

// Support a story
router.post('/:storyId/support', async (req, res) => {
  try {
    const { storyId } = req.params;

    const storyDoc = await db.collection('stories').doc(storyId).get();

    if (!storyDoc.exists) {
      return res.status(404).json({ error: 'Story not found' });
    }

    const story = storyDoc.data();

    await db.collection('stories').doc(storyId).update({
      supportCount: (story!.supportCount || 0) + 1
    });

    res.json({ message: 'Support recorded' });
  } catch (error) {
    console.error('Error recording support:', error);
    res.status(500).json({ error: 'Failed to record support' });
  }
});

// Helper function to index departments
async function indexDepartments(storyId: string, departments: any[]) {
  const batch = db.batch();

  for (const dept of departments) {
    const deptRef = db.collection('departmentIndex').doc(dept.name);
    const deptDoc = await deptRef.get();

    if (deptDoc.exists) {
      batch.update(deptRef, {
        storyIds: [...new Set([...(deptDoc.data()?.storyIds || []), storyId])],
        storyCount: (deptDoc.data()?.storyCount || 0) + 1,
        updatedAt: new Date().toISOString()
      });
    } else {
      batch.set(deptRef, {
        name: dept.name,
        storyIds: [storyId],
        storyCount: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
  }

  await batch.commit();
}

// Helper function to index agents
async function indexAgents(storyId: string, agents: any[]) {
  const batch = db.batch();

  for (const agent of agents) {
    const agentKey = `${agent.name}__${agent.department}`;
    const agentRef = db.collection('agentIndex').doc(agentKey);
    const agentDoc = await agentRef.get();

    if (agentDoc.exists) {
      batch.update(agentRef, {
        storyIds: [...new Set([...(agentDoc.data()?.storyIds || []), storyId])],
        storyCount: (agentDoc.data()?.storyCount || 0) + 1,
        updatedAt: new Date().toISOString()
      });
    } else {
      batch.set(agentRef, {
        name: agent.name,
        department: agent.department,
        storyIds: [storyId],
        storyCount: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
  }

  await batch.commit();
}

export default router;
