/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('User', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    UserProfileId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'UserProfile',
        key: 'Id'
      }
    },
    UserRoleId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    PermissionSetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'PermissionSet',
        key: 'Id'
      }
    },
    FirstName: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    LastName: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Username: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Password: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    VerificationCode: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    IsAgreeToTerms: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false
    },
    Status: {
      type: DataTypes.STRING(1),
      allowNull: true
    },
    ModuleTourJson: {
      type: DataTypes.STRING,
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
    FirebaseToken: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ContactNumberPrivacy: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    BirthDatePrivacy: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    sequelize,
    tableName: 'User',
    schema: 'dbo',
    timestamps: false
    });
};
