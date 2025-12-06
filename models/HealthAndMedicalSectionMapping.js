/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('HealthAndMedicalSectionMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    HealthAndMedicalId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'HealthAndMedical',
        key: 'Id'
      }
    },
    SectionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Section',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'HealthAndMedicalSectionMapping',
    schema: 'dbo',
    timestamps: false
    });
};
