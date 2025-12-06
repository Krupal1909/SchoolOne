/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('HealthAndMedicalClassMapping', {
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
    tableName: 'HealthAndMedicalClassMapping',
    schema: 'dbo',
    timestamps: false
    });
};
