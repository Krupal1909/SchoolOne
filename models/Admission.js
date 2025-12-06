/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Admission', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    NamePrefix: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    FirstName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    LastName: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Email: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    ContactNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Gender: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    FatherName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    MotherName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    BirthDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    DateOfInquiry: {
      type: DataTypes.DATEONLY,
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
    InquiryStatus: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0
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
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
        key: 'Id'
      }
    },
    FormNo: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    SchoolSrNo: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    DateOfAdmission: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    IsRte: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    House: {
      type: DataTypes.STRING,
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
    ParentMobile: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    FatherIncome: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    FatherOccupation: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Address: {
      type: DataTypes.STRING,
      allowNull: true
    },
    CasteCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'CasteCategory',
        key: 'Id'
      }
    },
    AdharcardNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    BhamashahNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    GuardianName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    GuardianMobile: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    GuardianAddress: {
      type: DataTypes.STRING,
      allowNull: true
    },
    GuardianEmail: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PreviousClass: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PreviousSchool: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PreviousSchoolFaculty: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PreviousSchoolMaxMark: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    PreviousSchoolObtainedMark: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    PreviousSchoolPercentage: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    UserProfileImage: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Attachments: {
      type: DataTypes.STRING,
      allowNull: true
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
    }
  }, {
    sequelize,
    tableName: 'Admission',
    schema: 'dbo',
    timestamps: false
    });
};
