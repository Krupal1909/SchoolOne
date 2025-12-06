/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CrmLead', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'User',
        key: 'Id'
      }
    },
    UserProfileId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'UserProfile',
        key: 'Id'
      }
    },
    CrmLeadStageId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CrmLeadSubStageId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CrmApplicationStageId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    FirstName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    LastName: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    IsVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsApplication: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    CrmLeadSourceId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CrmLeadMediumId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CrmLeadCampaignId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Score: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    Strength: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    EmailSent: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    SmsSent: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    WhatsAppSent: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    InboundCall: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    OutboundCall: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CrmCounsellorId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'CrmCounsellor',
        key: 'Id'
      }
    },
    LastActiveOn: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    CrmBranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'CrmBranch',
        key: 'Id'
      }
    },
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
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
    }
  }, {
    sequelize,
    tableName: 'CrmLead',
    schema: 'dbo',
    timestamps: false
    });
};
