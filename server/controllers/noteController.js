import { v4 as uuidv4 } from 'uuid';
import { getCollection, addToCollection } from '../config/db.js';

// GET /api/notes/:residentId
export function getNotes(req, res) {
  try {
    const notes = getCollection('notes')
      .filter((n) => n.residentId === req.params.residentId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Enrich with author names
    const users = getCollection('users');
    const enriched = notes.map((note) => {
      const author = users.find((u) => u.id === note.authorId);
      return { ...note, authorName: author ? `${author.firstName} ${author.lastName}` : 'Unknown' };
    });

    res.json({ notes: enriched });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch notes', error: err.message });
  }
}

// POST /api/notes
export function createNote(req, res) {
  try {
    const { residentId, content, category } = req.body;
    if (!residentId || !content) {
      return res.status(400).json({ message: 'Resident ID and content are required' });
    }

    const note = {
      id: uuidv4(),
      residentId,
      authorId: req.user.id,
      content,
      category: category || 'general',
      createdAt: new Date().toISOString(),
    };

    addToCollection('notes', note);
    res.status(201).json({ message: 'Note created', note });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create note', error: err.message });
  }
}
