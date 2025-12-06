/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('SyllabusTopicMapping', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    SyllabusId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Syllabus',
        key: 'Id'
      }
    },
    Topic: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'SyllabusTopicMapping',
    schema: 'dbo',
    timestamps: false
    });
};
