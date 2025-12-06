/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function (sequelize, DataTypes) {
  return sequelize.define('Institute', {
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
    Name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    HasMultiBranch: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    BranchCount: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    PlanId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Plan',
        key: 'Id'
      }
    },
    PlanPriceId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'PlanPrice',
        key: 'Id'
      }
    },
    PlanExpireOn: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    CreatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    UpdatedBy: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    UpdatedOn: {
      type: DataTypes.DATE,
      allowNull: true
    },
    Logo: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ReferralCode: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    IsSsp: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    ReferredByReferralCode: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    IsWhatsAppNotification: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    AffiliationNo: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    BankAccountNumber: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    BankIfscCode: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    BankName: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    Block: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    District: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    PspCode: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    UdiseCode: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    EnableJodo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    JodoBaseURL: {
      type: DataTypes.STRING,
      allowNull: true
    },
    JodoAuthURL: {
      type: DataTypes.STRING,
      allowNull: true
    },
    JodoAuthHeader: {
      type: DataTypes.STRING,
      allowNull: true
    },
    JodoKey: {
      type: DataTypes.STRING,
      allowNull: true
    },
    JodoSecret: {
      type: DataTypes.STRING,
      allowNull: true
    },
    CollectorCode: {
      type: DataTypes.STRING,
      allowNull: true
    },
    EnableOnlineFees: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Website: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    Email: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Mobile: {
      type: DataTypes.BIGINT,
      allowNull: true
    },
    Address: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Image: {
      type: DataTypes.STRING,
      allowNull: true
    },
    CurrencySymbol: {
      type: DataTypes.STRING(300),
      allowNull: true
    },
    BackgroundImage: {
      type: DataTypes.STRING,
      allowNull: true
    },
    Country: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    Icon: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ICardDesign: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    }
  }, {
    sequelize,
    tableName: 'Institute',
    schema: 'dbo',
    timestamps: false
  });
};
