/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Assignment', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    CategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AssignmentType',
        key: 'Id'
      }
    },
    AssignmentNo: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Title: {
      type: DataTypes.STRING(255),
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
    SubjectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Subject',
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
    Introduction: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Task: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Submission: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Deadline: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Assessment: {
      type: DataTypes.STRING,
      allowNull: true
    },
    DueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    AttachmentsJson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ScoreOutOf: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    IsForSpecificStudent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Visibility: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false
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
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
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
    CreatedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'Assignment',
    schema: 'dbo',
    timestamps: false
    });
};
