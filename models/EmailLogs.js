/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('EmailLogs', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    From: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    To: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    EmailSubject: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Status: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    IsFail: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    FailReason: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    InstituteId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Institute',
        key: 'Id'
      }
    },
    EmailBody: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'EmailLogs',
    schema: 'dbo',
    timestamps: false
    });
};
