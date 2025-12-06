/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ResultConfigurationSecondaryExamMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ResultConfigurationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ResultConfiguration',
        key: 'Id'
      }
    },
    SecondaryExamId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Exam',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ResultConfigurationSecondaryExamMapping',
    schema: 'dbo',
    timestamps: false
    });
};
