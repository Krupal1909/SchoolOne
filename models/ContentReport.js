/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ContentReport', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    Message: {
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
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    ContentReportTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ContentReportType',
        key: 'Id'
      }
    },
    DiscussionForumId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'DiscussionForum',
        key: 'Id'
      }
    },
    ReactionsId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Reactions',
        key: 'Id'
      }
    },
    PostId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Post',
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
    tableName: 'ContentReport',
    schema: 'dbo',
    timestamps: false
    });
};
