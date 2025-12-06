/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Parent', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    FirstName: {
      type: DataTypes.STRING(255), 
      allowNull: true
    },
    LastName: {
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
    Mobile: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    AlternateContactNumber: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Image: {
      type: DataTypes.STRING,
      allowNull: true
    },
    RelationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Relation',
        key: 'Id'
      }
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id',
      },
    },
    UserProfileId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'UserProfile',
        key: 'Id',
      }
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    // CreatedBy: {
    //   type: DataTypes.INTEGER,
    //   allowNull: true,
    //   references: {
    //     model: 'User',
    //     key: 'Id',
    //     hasManyAlias: "CreatedParent",
    //     belongsTo: "CreatedParent",
    //   },
      
    // },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    // UpdatedBy: {
    //   type: DataTypes.INTEGER,
    //   allowNull: true,
    //   references: {
    //     model: 'User',
    //     key: 'Id',
    //     hasManyAlias: "UpdatedParent",
    //     belongsTo: "UpdatedParent",
    //   },
    // },
    UpdatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'Parent',
    schema: 'dbo',
    timestamps: false
    });
};
