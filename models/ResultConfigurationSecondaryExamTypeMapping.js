/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('ResultConfigurationSecondaryExamTypeMapping', {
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
    SecondaryExamTypeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ExamType',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'ResultConfigurationSecondaryExamTypeMapping',
    schema: 'dbo',
    timestamps: false
    });
};
