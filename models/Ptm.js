/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Ptm', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    OrganizerUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    WorkFlowStatusId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'WorkFlowStatus',
        key: 'Id'
      }
    },
    Topic: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Description: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    StartTime: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    EndTime: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
        key: 'Id'
      }
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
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
    }
  }, {
    sequelize,
    tableName: 'Ptm',
    schema: 'dbo',
    timestamps: false
    });
};
