/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('NoticeBoardClassMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Class',
        key: 'Id'
      }
    },
    NoticeBoardId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'NoticeBoard',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'NoticeBoardClassMapping',
    schema: 'dbo',
    timestamps: false
    });
};
