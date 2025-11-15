import express from 'express';
import { getFirestore } from '../config/firebase';

const router = express.Router();
const db = getFirestore();

// Search departments
router.get('/departments', async (req, res) => {
  try {
    const { search, sortBy = 'storyCount' } = req.query;

    let query = db.collection('departmentIndex');

    const snapshot = await query.get();

    let departments = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Filter by search term
    if (search && typeof search === 'string') {
      const searchLower = search.toLowerCase();
      departments = departments.filter((dept: any) =>
        dept.name.toLowerCase().includes(searchLower)
      );
    }

    // Sort
    if (sortBy === 'storyCount') {
      departments.sort((a: any, b: any) => (b.storyCount || 0) - (a.storyCount || 0));
    } else if (sortBy === 'name') {
      departments.sort((a: any, b: any) => a.name.localeCompare(b.name));
    }

    res.json({ departments });
  } catch (error) {
    console.error('Error searching departments:', error);
    res.status(500).json({ error: 'Failed to search departments' });
  }
});

// Get department details
router.get('/departments/:departmentName', async (req, res) => {
  try {
    const { departmentName } = req.params;

    const deptDoc = await db.collection('departmentIndex').doc(departmentName).get();

    if (!deptDoc.exists) {
      return res.status(404).json({ error: 'Department not found' });
    }

    const deptData = deptDoc.data();

    // Get related stories
    const storyIds = deptData!.storyIds || [];
    const stories = [];

    // Fetch stories in batches (Firestore 'in' query limit is 10)
    for (let i = 0; i < storyIds.length; i += 10) {
      const batch = storyIds.slice(i, i + 10);
      const storiesSnapshot = await db.collection('stories')
        .where('__name__', 'in', batch)
        .where('isPublic', '==', true)
        .get();

      stories.push(...storiesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })));
    }

    res.json({
      department: {
        id: deptDoc.id,
        ...deptData
      },
      stories
    });
  } catch (error) {
    console.error('Error fetching department details:', error);
    res.status(500).json({ error: 'Failed to fetch department details' });
  }
});

// Search agents
router.get('/agents', async (req, res) => {
  try {
    const { search, department, sortBy = 'storyCount' } = req.query;

    let query = db.collection('agentIndex');

    const snapshot = await query.get();

    let agents = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Filter by search term
    if (search && typeof search === 'string') {
      const searchLower = search.toLowerCase();
      agents = agents.filter((agent: any) =>
        agent.name.toLowerCase().includes(searchLower)
      );
    }

    // Filter by department
    if (department && typeof department === 'string') {
      agents = agents.filter((agent: any) =>
        agent.department.toLowerCase().includes(department.toLowerCase())
      );
    }

    // Sort
    if (sortBy === 'storyCount') {
      agents.sort((a: any, b: any) => (b.storyCount || 0) - (a.storyCount || 0));
    } else if (sortBy === 'name') {
      agents.sort((a: any, b: any) => a.name.localeCompare(b.name));
    }

    res.json({ agents });
  } catch (error) {
    console.error('Error searching agents:', error);
    res.status(500).json({ error: 'Failed to search agents' });
  }
});

// Get agent details
router.get('/agents/:agentId', async (req, res) => {
  try {
    const { agentId } = req.params;

    const agentDoc = await db.collection('agentIndex').doc(agentId).get();

    if (!agentDoc.exists) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const agentData = agentDoc.data();

    // Get related stories
    const storyIds = agentData!.storyIds || [];
    const stories = [];

    // Fetch stories in batches
    for (let i = 0; i < storyIds.length; i += 10) {
      const batch = storyIds.slice(i, i + 10);
      const storiesSnapshot = await db.collection('stories')
        .where('__name__', 'in', batch)
        .where('isPublic', '==', true)
        .get();

      stories.push(...storiesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })));
    }

    res.json({
      agent: {
        id: agentDoc.id,
        ...agentData
      },
      stories
    });
  } catch (error) {
    console.error('Error fetching agent details:', error);
    res.status(500).json({ error: 'Failed to fetch agent details' });
  }
});

// Get statistics
router.get('/stats', async (req, res) => {
  try {
    const [storiesSnapshot, departmentsSnapshot, agentsSnapshot] = await Promise.all([
      db.collection('stories').where('isPublic', '==', true).count().get(),
      db.collection('departmentIndex').count().get(),
      db.collection('agentIndex').count().get()
    ]);

    const stats = {
      totalStories: storiesSnapshot.data().count,
      totalDepartments: departmentsSnapshot.data().count,
      totalAgents: agentsSnapshot.data().count,
      lastUpdated: new Date().toISOString()
    };

    res.json({ stats });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;
