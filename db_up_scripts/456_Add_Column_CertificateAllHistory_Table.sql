SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

--Add Columns In CertificateAllHistory Table

ALTER TABLE [dbo].[CertificateAllHistory] ADD [AdmissionNo] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [BookNo] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [AdmittedClass] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [Nationality] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [CastCategory] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [LastStudiedClass] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [SubjectOffered] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [ResultStatus] [bit] NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [LastExamDetails] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [QualifyForNextClass] [bit] NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [FeeConcession] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [DueFees] [bit] NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [StudentParticipation] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [StudentAchievement] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [NoOfMeetingSchool] [int] NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [ApaarId] NVARCHAR(250) NULL;
ALTER TABLE [dbo].[CertificateAllHistory] ADD [HeaderDetails] NVARCHAR(250) NULL;