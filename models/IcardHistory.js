/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('IcardHistory', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    UserRoleId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    UserIdsJSON: {
      type: DataTypes.STRING,
      allowNull: false
    },
    ClassIdsJSON: {
      type: DataTypes.STRING,
      allowNull: true
    },
    SectionIdsJSON: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Status: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    FileUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    FileName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    TemplateId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CreatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'IcardHistory',
    schema: 'dbo',
    timestamps: false
    });
};
