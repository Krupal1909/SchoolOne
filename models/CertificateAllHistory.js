/* jshint indent: 2 */

const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('CertificateAllHistory', {
    Id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    StudentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Student',
        key: 'Id'
      }
    },
    StudentAcademicYearMappingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'StudentAcademicYearMapping',
        key: 'Id'
      }
    },
    FileName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    FileUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    CertificateType: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    BranchId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Branch',
        key: 'Id'
      }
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
    Status: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    BonafideReference: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    HeaderDate: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    GenerateDate: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Remarks: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    Qualification: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    RegistrationNo: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    SSCIndex: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    HSCIndex: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    SerialNo: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Progress: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Conduct: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    LeavingDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    LeavingReason: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    AttendanceDays: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    StdSinceWhen: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    AdmissionNo: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    BookNo: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    AdmittedClass: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    Nationality: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    CastCategory: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    LastStudiedClass: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    SubjectOffered: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    ResultStatus: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    LastExamDetails: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    QualifyForNextClass: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    FeeConcession: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    DueFees: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    StudentParticipation: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    StudentAchievement: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    NoOfMeetingSchool: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ApaarId: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    HeaderDetails: {
      type: DataTypes.STRING(250),
      allowNull: true
    },
    AcademicYearId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'AcademicYear',
        key: 'Id'
      }
    }
  }, {
    sequelize,
    tableName: 'CertificateAllHistory',
    schema: 'dbo',
    timestamps: false
    });
};
