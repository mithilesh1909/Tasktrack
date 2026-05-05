const { Task, Project, User } = require('../models');
const { Op } = require('sequelize');

const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, assigned_to, priority, due_date } = req.body;
    const userId = req.user.id;

    // Check if project exists
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const task = await Task.create({
      title,
      description,
      project_id: projectId,
      assigned_to: assigned_to || null,
      created_by: userId,
      priority: priority || 'medium',
      due_date: due_date || null
    });

    const taskWithDetails = await Task.findByPk(task.id, {
      include: [
        { association: 'assignee', attributes: ['id', 'name', 'email'] },
        { association: 'creator', attributes: ['id', 'name'] }
      ]
    });

    res.status(201).json({
      message: 'Task created successfully',
      task: taskWithDetails
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status, priority, assigned_to } = req.query;

    const where = { project_id: projectId };

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assigned_to) where.assigned_to = assigned_to;

    const tasks = await Task.findAll({
      where,
      include: [
        { association: 'assignee', attributes: ['id', 'name', 'email'] },
        { association: 'creator', attributes: ['id', 'name'] }
      ],
      order: [['due_date', 'ASC']]
    });

    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getTaskById = async (req, res) => {
  try {
    const { projectId, taskId } = req.params;

    const task = await Task.findOne({
      where: { id: taskId, project_id: projectId },
      include: [
        { association: 'assignee', attributes: ['id', 'name', 'email'] },
        { association: 'creator', attributes: ['id', 'name'] }
      ]
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateTask = async (req, res) => {
  try {
    const { projectId, taskId } = req.params;
    const { title, description, assigned_to, status, priority, due_date } = req.body;

    const task = await Task.findOne({
      where: { id: taskId, project_id: projectId }
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (!req.isProjectAdmin && task.created_by !== req.user.id && task.assigned_to !== req.user.id) {
      return res.status(403).json({ error: 'Only admins, creators, or assignees can update this task' });
    }

    await task.update({
      title: title || task.title,
      description: description || task.description,
      assigned_to: assigned_to !== undefined ? assigned_to : task.assigned_to,
      status: status || task.status,
      priority: priority || task.priority,
      due_date: due_date || task.due_date
    });

    const updatedTask = await Task.findByPk(task.id, {
      include: [
        { association: 'assignee', attributes: ['id', 'name', 'email'] },
        { association: 'creator', attributes: ['id', 'name'] }
      ]
    });

    res.json({
      message: 'Task updated successfully',
      task: updatedTask
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { projectId, taskId } = req.params;

    const task = await Task.findOne({
      where: { id: taskId, project_id: projectId }
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (!req.isProjectAdmin && task.created_by !== req.user.id && task.assigned_to !== req.user.id) {
      return res.status(403).json({ error: 'Only admins, creators, or assignees can delete this task' });
    }

    await task.destroy();

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all tasks assigned to user
    const myTasks = await Task.findAll({
      where: { assigned_to: userId },
      include: [
        { association: 'project', attributes: ['id', 'name'] },
        { association: 'creator', attributes: ['id', 'name'] }
      ],
      order: [['due_date', 'ASC']]
    });

    // Get overdue tasks
    const overdueTasks = myTasks.filter(
      task => task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed'
    );

    // Get task statistics
    const stats = {
      total: myTasks.length,
      pending: myTasks.filter(t => t.status === 'pending').length,
      inProgress: myTasks.filter(t => t.status === 'in_progress').length,
      completed: myTasks.filter(t => t.status === 'completed').length,
      overdue: overdueTasks.length
    };

    res.json({
      stats,
      myTasks,
      overdueTasks
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask, getDashboard };
