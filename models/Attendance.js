/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Attendance', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    ClassId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Class',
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
    },
    SubjectId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Subject',
        key: 'Id'
      }
    },
    LocationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Location',
        key: 'Id'
      }
    },
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    TimeSlotInString: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Note: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    DayCategory: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'Attendance',
    schema: 'dbo',
    timestamps: false
    });
};
