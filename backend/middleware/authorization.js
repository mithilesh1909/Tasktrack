const { Project, TeamMember } = require('../models');

const checkProjectAccess = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.body.projectId;
    const userId = req.user.id;

    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user is admin of project or is a member
    if (project.admin_id === userId) {
      req.isProjectAdmin = true;
      return next();
    }

    const teamMember = await TeamMember.findOne({
      where: { project_id: projectId, user_id: userId }
    });

    if (!teamMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    req.isProjectAdmin = teamMember.role === 'admin';
    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const requireProjectAdmin = (req, res, next) => {
  if (!req.isProjectAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

module.exports = { checkProjectAccess, requireProjectAdmin };
