/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('NoticeBoardSectionMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    SectionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Section',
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
    tableName: 'NoticeBoardSectionMapping',
    schema: 'dbo',
    timestamps: false
    });
};
