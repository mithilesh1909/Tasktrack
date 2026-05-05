'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class TeamMember extends Model {
    static associate(models) {
      TeamMember.belongsTo(models.Project, { foreignKey: 'project_id', as: 'project' });
      TeamMember.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    }
  }

  TeamMember.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      project_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      role: {
        type: DataTypes.ENUM('admin', 'member'),
        defaultValue: 'member'
      }
    },
    {
      sequelize,
      modelName: 'TeamMember',
      tableName: 'team_members'
    }
  );

  return TeamMember;
};
