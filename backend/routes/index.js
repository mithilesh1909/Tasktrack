const express = require('express');
const { body, query } = require('express-validator');
const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const projectController = require('../controllers/projectController');
const taskController = require('../controllers/taskController');
const teamController = require('../controllers/teamController');
const authenticateToken = require('../middleware/auth');
const { checkProjectAccess, requireProjectAdmin } = require('../middleware/authorization');
const handleValidationErrors = require('../middleware/validation');

const router = express.Router();

router.post(
  '/auth/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters')
  ],
  handleValidationErrors,
  authController.register
);

router.post(
  '/auth/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  handleValidationErrors,
  authController.login
);

router.get('/auth/me', authenticateToken, authController.getCurrentUser);
router.get('/users', authenticateToken, userController.getAllUsers);

router.post(
  '/projects',
  authenticateToken,
  [body('name').trim().notEmpty().withMessage('Project name is required')],
  handleValidationErrors,
  projectController.createProject
);
router.get('/projects', authenticateToken, projectController.getProjects);
router.get('/projects/:projectId', authenticateToken, checkProjectAccess, projectController.getProjectById);
router.put(
  '/projects/:projectId',
  authenticateToken,
  checkProjectAccess,
  requireProjectAdmin,
  [body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty')],
  handleValidationErrors,
  projectController.updateProject
);
router.delete(
  '/projects/:projectId',
  authenticateToken,
  checkProjectAccess,
  requireProjectAdmin,
  projectController.deleteProject
);

router.get('/projects/:projectId/tasks', authenticateToken, checkProjectAccess, taskController.getTasks);
router.post(
  '/projects/:projectId/tasks',
  authenticateToken,
  checkProjectAccess,
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high'])
      .withMessage('Priority must be low, medium, or high'),
    body('status')
      .optional()
      .isIn(['pending', 'in_progress', 'completed'])
      .withMessage('Status must be pending, in_progress, or completed')
  ],
  handleValidationErrors,
  taskController.createTask
);
router.get('/projects/:projectId/tasks/:taskId', authenticateToken, checkProjectAccess, taskController.getTaskById);
router.put(
  '/projects/:projectId/tasks/:taskId',
  authenticateToken,
  checkProjectAccess,
  [
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high'])
      .withMessage('Priority must be low, medium, or high'),
    body('status')
      .optional()
      .isIn(['pending', 'in_progress', 'completed'])
      .withMessage('Status must be pending, in_progress, or completed')
  ],
  handleValidationErrors,
  taskController.updateTask
);
router.delete('/projects/:projectId/tasks/:taskId', authenticateToken, checkProjectAccess, taskController.deleteTask);

router.get('/projects/:projectId/members', authenticateToken, checkProjectAccess, teamController.getTeamMembers);
router.post(
  '/projects/:projectId/members',
  authenticateToken,
  checkProjectAccess,
  requireProjectAdmin,
  [
    body('user_id').isInt().withMessage('User ID is required'),
    body('role')
      .optional()
      .isIn(['admin', 'member'])
      .withMessage('Role must be admin or member')
  ],
  handleValidationErrors,
  teamController.addTeamMember
);
router.put(
  '/projects/:projectId/members/:memberId',
  authenticateToken,
  checkProjectAccess,
  requireProjectAdmin,
  [body('role').isIn(['admin', 'member']).withMessage('Role must be admin or member')],
  handleValidationErrors,
  teamController.updateTeamMember
);
router.delete(
  '/projects/:projectId/members/:memberId',
  authenticateToken,
  checkProjectAccess,
  requireProjectAdmin,
  teamController.removeTeamMember
);

router.get('/dashboard', authenticateToken, taskController.getDashboard);

module.exports = router;
