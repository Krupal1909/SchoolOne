/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Exam', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ExamTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ExamType',
        key: 'Id'
      }
    },
    Name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    StartTimeInFloat: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    EndTimeInFloat: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    StartTimeInString: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    EndTimeInString: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    DurationInMinutes: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Class',
        key: 'Id'
      }
    },
    LocationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Location',
        key: 'Id'
      }
    },
    TotalMarks: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    PassingMarks: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    GradeSetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'GradeSet',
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
    Instructions: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsOnline: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    AcademicYearId: {
      type: DataTypes.INTEGER,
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
    Topics: {
      type: DataTypes.STRING,
      allowNull: true
    },
    AttachmentJson: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'Exam',
    schema: 'dbo',
    timestamps: false
    });
};
