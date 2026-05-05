const { Project, TeamMember, Task, User } = require('../models');
const { Op } = require('sequelize');

const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const adminId = req.user.id;

    const project = await Project.create({
      name,
      description,
      admin_id: adminId,
      status: 'active'
    });

    // Add admin as team member
    await TeamMember.create({
      project_id: project.id,
      user_id: adminId,
      role: 'admin'
    });

    res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getProjects = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get projects where user is admin or member
    const projects = await Project.findAll({
      where: {
        [Op.or]: [
          { admin_id: userId }
        ]
      },
      include: [
        {
          association: 'admin',
          attributes: ['id', 'name', 'email']
        },
        {
          association: 'members',
          attributes: ['id', 'role'],
          include: {
            association: 'user',
            attributes: ['id', 'name', 'email']
          }
        }
      ]
    });

    // Also get projects where user is a member
    const memberProjects = await Project.findAll({
      include: [
        {
          association: 'members',
          where: { user_id: userId },
          required: true,
          attributes: ['id', 'role']
        },
        {
          association: 'admin',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    const allProjects = [...projects, ...memberProjects];
    const uniqueProjects = Array.from(new Map(allProjects.map(p => [p.id, p])).values());

    res.json(uniqueProjects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findByPk(projectId, {
      include: [
        {
          association: 'admin',
          attributes: ['id', 'name', 'email']
        },
        {
          association: 'members',
          attributes: ['id', 'role'],
          include: {
            association: 'user',
            attributes: ['id', 'name', 'email']
          }
        },
        {
          association: 'tasks',
          include: [
            {
              association: 'assignee',
              attributes: ['id', 'name', 'email']
            },
            {
              association: 'creator',
              attributes: ['id', 'name']
            }
          ]
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, description, status } = req.body;

    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await project.update({ name, description, status });

    res.json({
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await project.destroy();

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { createProject, getProjects, getProjectById, updateProject, deleteProject };
