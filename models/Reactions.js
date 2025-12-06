/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Reactions', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    Type: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Description: {
      type: DataTypes.STRING,
      allowNull: true
    },
    IdeasId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Ideas',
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
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CommentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Reactions',
        key: 'Id',
        hasManyAlias:"ReplyReactions"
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
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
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
    Attachment: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'Reactions',
    schema: 'dbo',
    timestamps: false
    });
};
