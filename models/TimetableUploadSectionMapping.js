/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('TimetableUploadSectionMapping', {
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
    TimetableUploadId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'TimetableUpload',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'TimetableUploadSectionMapping',
    schema: 'dbo',
    timestamps: false
    });
};
