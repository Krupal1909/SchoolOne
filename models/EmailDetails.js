/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('EmailDetails', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    From: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    To: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    FromEmailId: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Subject: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    Attachment: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    AttachmentJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Body: {
      type: DataTypes.STRING,
      allowNull: true
    },
    MarkedForJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    StarredForJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    DeletedForJson: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'EmailDetails',
    schema: 'dbo',
    timestamps: false
    });
};
