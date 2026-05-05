'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Task extends Model {
    static associate(models) {
      Task.belongsTo(models.Project, { foreignKey: 'project_id', as: 'project' });
      Task.belongsTo(models.User, { foreignKey: 'assigned_to', as: 'assignee' });
      Task.belongsTo(models.User, { foreignKey: 'created_by', as: 'creator' });
    }
  }

  Task.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT
      },
      project_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      assigned_to: {
        type: DataTypes.INTEGER
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      status: {
        type: DataTypes.ENUM('pending', 'in_progress', 'completed'),
        defaultValue: 'pending'
      },
      priority: {
        type: DataTypes.ENUM('low', 'medium', 'high'),
        defaultValue: 'medium'
      },
      due_date: {
        type: DataTypes.DATE
      }
    },
    {
      sequelize,
      modelName: 'Task',
      tableName: 'tasks'
    }
  );

  return Task;
};
