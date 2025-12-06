/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('NewEventDays', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    NewEventId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'NewEvent',
        key: 'Id'
      }
    },
    Date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    StartTime: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    Name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    Location: {
      type: DataTypes.STRING,
      allowNull: true
    },
    EventType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Adult: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Child: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Guest: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    AdultPrice: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    ChildPrice: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    GuestPrice: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    BalanceSheetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'BalanceSheet',
        key: 'Id'
      }
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    CreatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    UpdatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    Day: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'NewEventDays',
    schema: 'dbo',
    timestamps: false
    });
};
