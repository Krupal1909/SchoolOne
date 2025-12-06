/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Student', {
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
        key: 'Id',
        hasOneAlias: 'Student'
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
    FirstName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    LastName: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    RollNo: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    EnrolmentNo: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    BeaconId: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    FatherName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    FatherOccupation: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    MotherName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    MotherOccupation: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    ParentEmail: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    ParentMobile: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    PreviousSchool: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    CastCategory: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    BoardId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Board',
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
    UniqueId: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    SchoolId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'School',
        key: 'Id'
      }
    },
    PreviousSchoolPercentage: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsStudentLeft: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    SchoolSrNo: {
      type: DataTypes.STRING(50),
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
    ReligionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Religion',
        key: 'Id'
      }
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
    Documents: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IsInActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsNewStudent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    AcademicBranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicBranch',
        key: 'Id'
      }
    },
    IsAlumina: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    UIDNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PermanentAddress: {
      type: DataTypes.STRING,
      allowNull: true
    },
    AlternateContactNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PlaceOfBirth: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    GRNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    FatherContactNumberOffice: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    MotherContactNumberOffice: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    FatherPhotograph: {
      type: DataTypes.STRING,
      allowNull: true
    },
    MotherPhotograph: {
      type: DataTypes.STRING,
      allowNull: true
    },
    NameAsPerAdharCard: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    MotherAadhaarNo: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    FatherAadhaarNo: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PENNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    ParentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Parent',
        key: 'Id'
      }
    },
    HouseId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'House',
        key: 'Id'
      }
    },
    RelationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Relation',
        key: 'Id'
      }
    },
    IsActivity: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    sequelize,
    tableName: 'Student',
    schema: 'dbo',
    timestamps: false
    });
};
