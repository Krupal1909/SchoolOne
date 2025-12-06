/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('PostComments', {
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
    PostId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Post',
        key: 'Id'
      }
    },
    Comment: {
      type: DataTypes.STRING,
      allowNull: true
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    CommentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'PostComments',
        key: 'Id',
        hasManyAlias: 'Replies'
      }
    }
  }, {
    sequelize,
    tableName: 'PostComments',
    schema: 'dbo',
    timestamps: false
    });
};
