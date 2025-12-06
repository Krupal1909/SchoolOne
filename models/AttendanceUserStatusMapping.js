/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('AttendanceUserStatusMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    AttendanceId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Attendance',
        key: 'Id'
      }
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Note: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    Point: {
      type: DataTypes.FLOAT,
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
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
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
    },
    AttendanceStatusId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AttendanceStatus',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'AttendanceUserStatusMapping',
    schema: 'dbo',
    timestamps: false
    });
};
