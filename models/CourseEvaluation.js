/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CourseEvaluation', {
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
    StudentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Student',
        key: 'Id'
      }
    },
    FacultyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Faculty',
        key: 'Id'
      }
    },
    CourseAttendanceId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'CourseAttendance',
        key: 'Id'
      }
    },
    Experience: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Pace: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Duration: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ContentQuality: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Interaction: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Infrastructure: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    RemarkExperience: {
      type: DataTypes.STRING,
      allowNull: true
    },
    RemarkPace: {
      type: DataTypes.STRING,
      allowNull: true
    },
    RemarkDuration: {
      type: DataTypes.STRING,
      allowNull: true
    },
    RemarkContentQuality: {
      type: DataTypes.STRING,
      allowNull: true
    },
    RemarkInteraction: {
      type: DataTypes.STRING,
      allowNull: true
    },
    RemarkInfrastructure: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: true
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
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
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
    }
  }, {
    sequelize,
    tableName: 'CourseEvaluation',
    schema: 'dbo',
    timestamps: false
    });
};
