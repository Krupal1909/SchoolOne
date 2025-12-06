/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('UserProfile', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    UserRoleId: {
      type: DataTypes.INTEGER,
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
    MiddleName: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    NamePrefix: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Gender: {
      type: DataTypes.INTEGER,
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
    AdharcardNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    AddressLine1: {
      type: DataTypes.STRING,
      allowNull: true
    },
    AddressLine2: {
      type: DataTypes.STRING,
      allowNull: true
    },
    City: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    State: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Country: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PinCode: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    BloodGroup: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    BirthMark: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    JoiningDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    BirthDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    UserProfileImage: {
      type: DataTypes.STRING,
      allowNull: true
    },
    About: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Achievements: {
      type: DataTypes.STRING,
      allowNull: true
    },
    BaseSalary: {
      type: DataTypes.DECIMAL,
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
    CrmBranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'CrmBranch',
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
    Age: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Designation: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Website: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    CompanyName: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'UserProfile',
    schema: 'dbo',
    timestamps: false
    });
};
