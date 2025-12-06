/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('EmailTemplate', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Name: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Module: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Html: {
      type: DataTypes.STRING,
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
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    UpdatedOn: {
      type: DataTypes.DATE,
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
    EmailSubject: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    DesignObject: {
      type: DataTypes.STRING,
      allowNull: true
    },
    InstituteId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Institute',
        key: 'Id'
      }
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    ParentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'EmailTemplate',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'EmailTemplate',
    schema: 'dbo',
    timestamps: false
    });
};
