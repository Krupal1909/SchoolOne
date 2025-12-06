/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('OnlineLecture', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Title: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    StartTime: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    EndTime: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    Link: {
      type: DataTypes.TEXT,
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
    LocationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Location',
        key: 'Id'
      }
    },
    BoardId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Board',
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
    SubjectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Subject',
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
    tableName: 'OnlineLecture',
    schema: 'dbo',
    timestamps: false
    });
};
