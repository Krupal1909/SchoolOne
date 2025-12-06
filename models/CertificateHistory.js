/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CertificateHistory', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    EventId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Event',
        key: 'Id'
      }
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
    UserRoleIdsJOSN: {
      type: DataTypes.STRING,
      allowNull: true
    },
    UserIdsJSON: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ClassIdsJSON: {
      type: DataTypes.STRING,
      allowNull: true
    },
    SectionIdsJSON: {
      type: DataTypes.STRING,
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
    },
    CertificateHeader: {
      type: DataTypes.STRING,
      allowNull: true
    },
    CertificateParagraph: {
      type: DataTypes.STRING,
      allowNull: true
    },
    BackgroundURL: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'CertificateHistory',
    schema: 'dbo',
    timestamps: false
    });
};
