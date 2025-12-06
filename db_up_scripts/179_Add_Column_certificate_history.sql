SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column CertificateHeader, CertificateParagraph in CertificateHistory
ALTER TABLE [dbo].[CertificateHistory] 
ADD [CertificateHeader] [nvarchar](max) NULL,
[CertificateParagraph] [nvarchar](max) NULL,
[BackgroundURL] [nvarchar](max) NULL;