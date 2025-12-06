SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[EmergencyNumber] ADD [BranchId] [int] NULL;
ALTER TABLE [dbo].[EmergencyNumber] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[EmergencyNumber]  WITH CHECK ADD CONSTRAINT [FK_EmergencyNumber_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[EmergencyNumber]  WITH CHECK ADD CONSTRAINT [FK_EmergencyNumber_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);


-- IdeaCategory


ALTER TABLE [dbo].[IdeaCategory] ADD [BranchId] [int] NULL;
ALTER TABLE [dbo].[IdeaCategory] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[IdeaCategory]  WITH CHECK ADD CONSTRAINT [FK_IdeaCategory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[IdeaCategory]  WITH CHECK ADD CONSTRAINT [FK_IdeaCategory_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);


-- Ideas


ALTER TABLE [dbo].[Ideas] ADD [BranchId] [int] NULL;
ALTER TABLE [dbo].[Ideas] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[Ideas]  WITH CHECK ADD CONSTRAINT [FK_Ideas_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[Ideas]  WITH CHECK ADD CONSTRAINT [FK_Ideas_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

-- Reactions


ALTER TABLE [dbo].[Reactions] ADD [BranchId] [int] NULL;
ALTER TABLE [dbo].[Reactions] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[Reactions]  WITH CHECK ADD CONSTRAINT [FK_Reactions_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[Reactions]  WITH CHECK ADD CONSTRAINT [FK_Reactions_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

-- DocumentCategory


ALTER TABLE [dbo].[DocumentCategory] ADD [BranchId] [int] NULL;
ALTER TABLE [dbo].[DocumentCategory] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[DocumentCategory]  WITH CHECK ADD CONSTRAINT [FK_DocumentCategory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[DocumentCategory]  WITH CHECK ADD CONSTRAINT [FK_DocumentCategory_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

-- LostAndFound


ALTER TABLE [dbo].[LostAndFound] ADD [BranchId] [int] NULL;
ALTER TABLE [dbo].[LostAndFound] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[LostAndFound]  WITH CHECK ADD CONSTRAINT [FK_LostAndFound_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[LostAndFound]  WITH CHECK ADD CONSTRAINT [FK_LostAndFound_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);