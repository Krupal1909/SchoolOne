/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CourseAttendance', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    CourseTimetableId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'CourseTimetable',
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
    StudentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Student',
        key: 'Id'
      }
    },
    AttendanceStatusId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'AttendanceStatus',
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
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'CourseAttendance',
    schema: 'dbo',
    timestamps: false
    });
};
