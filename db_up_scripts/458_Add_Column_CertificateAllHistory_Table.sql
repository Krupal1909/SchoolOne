SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

--Add Column AcademicYearId In CertificateAllHistory Table

ALTER TABLE [dbo].[CertificateAllHistory] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[CertificateAllHistory] WITH CHECK ADD CONSTRAINT [FK_CertificateAllHistory_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);