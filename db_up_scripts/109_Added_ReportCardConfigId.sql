IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ReportCardConfigId' AND OBJECT_ID = OBJECT_ID(N'ReportCardConfigExamPercentage'))
BEGIN
    Alter Table ReportCardConfigExamPercentage ADD [ReportCardConfigId] INT NULL
END

ALTER TABLE [dbo].[ReportCardConfigExamPercentage]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfigExamPercentage_ReportCardConfig_ReportCardConfigId] FOREIGN KEY([ReportCardConfigId])
REFERENCES [dbo].[ReportCardConfig] ([Id])