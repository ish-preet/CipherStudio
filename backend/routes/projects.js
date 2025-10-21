const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Project = require('../models/Project');

// Log all API calls for debugging
router.use((req, res, next) => {
  console.log(`[${req.method}] ${req.originalUrl}`, req.body || '');
  next();
});

// 🟢 CREATE Project
router.post('/', async (req, res) => {
  try {
    const { name, files } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, error: 'Project name is required' });
    }

    if (!files || !Array.isArray(files)) {
      return res.status(400).json({ success: false, error: 'Files must be an array' });
    }

    const project = new Project({ name, files });
    await project.save();

    console.log('✅ Project saved:', project._id);
    res.json({ success: true, projectId: project._id });
  } catch (err) {
    console.error('❌ Error saving project:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 🟢 GET Project by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid project ID format' });
    }

    const project = await Project.findById(id).lean();

    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    // ✅ Ensure "files" always exists (avoids frontend crashes)
    project.files = Array.isArray(project.files) ? project.files : [];

    res.json({ success: true, project });
  } catch (err) {
    console.error('❌ Error loading project:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 🟢 UPDATE Project (overwrite)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, files } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid project ID format' });
    }

    if (!name || !Array.isArray(files)) {
      return res.status(400).json({ success: false, error: 'Invalid project data' });
    }

    const updated = await Project.findByIdAndUpdate(
      id,
      { name, files },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    res.json({ success: true, project: updated });
  } catch (err) {
    console.error('❌ Error updating project:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 🟢 DELETE Project
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid project ID format' });
    }

    const deleted = await Project.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    res.json({ success: true });
  } catch (err) {
    console.error('❌ Error deleting project:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
