/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('StudentSiblingMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    SiblingDetailId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'SiblingDetail',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'StudentSiblingMapping',
    schema: 'dbo',
    timestamps: false
    });
};
