/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('UserDocumentClassMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    UserDocumentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'UserDocument',
        key: 'Id'
      }
    },
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Class',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'UserDocumentClassMapping',
    schema: 'dbo',
    timestamps: false
    });
};
