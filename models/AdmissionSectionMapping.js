/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('AdmissionSectionMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    AdmissionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Admission',
        key: 'Id'
      }
    },
    SectionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Section',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'AdmissionSectionMapping',
    schema: 'dbo',
    timestamps: false
    });
};
