'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Project extends Model {
    static associate(models) {
      Project.belongsTo(models.User, { foreignKey: 'admin_id', as: 'admin' });
      Project.hasMany(models.Task, { foreignKey: 'project_id', as: 'tasks', onDelete: 'CASCADE' });
      Project.hasMany(models.TeamMember, { foreignKey: 'project_id', as: 'members', onDelete: 'CASCADE' });
    }
  }

  Project.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT
      },
      admin_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      status: {
        type: DataTypes.ENUM('active', 'archived'),
        defaultValue: 'active'
      }
    },
    {
      sequelize,
      modelName: 'Project',
      tableName: 'projects'
    }
  );

  return Project;
};
