/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Timetable', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    WeekDay: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    TimingSlotId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'TimingSlot',
        key: 'Id'
      }
    },
    ClassRoomId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ClassRoom',
        key: 'Id'
      }
    },
    ClassSectionMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ClassSectionMapping',
        key: 'Id'
      }
    },
    SubjectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Subject',
        key: 'Id'
      }
    },
    FacultyId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Faculty',
        key: 'Id'
      }
    },
    ZoomReqJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ZoomResJson: {
      type: DataTypes.STRING,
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
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Class',
        key: 'Id'
      }
    },
    SectionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Section',
        key: 'Id'
      }
    },
    ClubbedClassRoomId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ClassRoom',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'Timetable',
    schema: 'dbo',
    timestamps: false
    });
};
