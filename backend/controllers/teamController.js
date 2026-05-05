const { TeamMember, User, Project } = require('../models');

const addTeamMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { user_id, role } = req.body;

    // Check if project exists
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user exists
    const user = await User.findByPk(user_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already a member
    const existingMember = await TeamMember.findOne({
      where: { project_id: projectId, user_id }
    });

    if (existingMember) {
      return res.status(400).json({ error: 'User is already a member of this project' });
    }

    const teamMember = await TeamMember.create({
      project_id: projectId,
      user_id,
      role: role || 'member'
    });

    const memberWithDetails = await TeamMember.findByPk(teamMember.id, {
      include: {
        association: 'user',
        attributes: ['id', 'name', 'email']
      }
    });

    res.status(201).json({
      message: 'Team member added successfully',
      member: memberWithDetails
    });
  } catch (error) {
    console.error('Add team member error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getTeamMembers = async (req, res) => {
  try {
    const { projectId } = req.params;

    const members = await TeamMember.findAll({
      where: { project_id: projectId },
      include: {
        association: 'user',
        attributes: ['id', 'name', 'email']
      }
    });

    res.json(members);
  } catch (error) {
    console.error('Get team members error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateTeamMember = async (req, res) => {
  try {
    const { projectId, memberId } = req.params;
    const { role } = req.body;

    const member = await TeamMember.findOne({
      where: { id: memberId, project_id: projectId }
    });

    if (!member) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    await member.update({ role });

    const updatedMember = await TeamMember.findByPk(member.id, {
      include: {
        association: 'user',
        attributes: ['id', 'name', 'email']
      }
    });

    res.json({
      message: 'Team member updated successfully',
      member: updatedMember
    });
  } catch (error) {
    console.error('Update team member error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const removeTeamMember = async (req, res) => {
  try {
    const { projectId, memberId } = req.params;

    const member = await TeamMember.findOne({
      where: { id: memberId, project_id: projectId }
    });

    if (!member) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    await member.destroy();

    res.json({ message: 'Team member removed successfully' });
  } catch (error) {
    console.error('Remove team member error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { addTeamMember, getTeamMembers, updateTeamMember, removeTeamMember };
