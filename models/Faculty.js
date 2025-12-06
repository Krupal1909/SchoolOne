/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Faculty', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    UserProfileId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'UserProfile',
        key: 'Id'
      }
    },
    QualificationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Qualification',
        key: 'Id'
      }
    },
    FirstName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    LastName: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    ExperienceInYear: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ExperienceInMonth: {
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
      allowNull: true
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    UpdatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    TimingSetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'TimingSet',
        key: 'Id'
      }
    },
    IsClassTeacher: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    ClassTeacherOfClassId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Class',
        key: 'Id'
      }
    },
    ClassTeacherOfSectionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Section',
        key: 'Id'
      }
    },
    IsActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    Address: {
      type: DataTypes.STRING,
      allowNull: true
    },
    RetirementDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    JobTitle: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IdCardNumber: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'Faculty',
    schema: 'dbo',
    timestamps: false
    });
};
