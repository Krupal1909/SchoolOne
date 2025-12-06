SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Add Column BranchId and AcademicYearId in TimeTable

ALTER TABLE [dbo].[Timetable] 
ADD AcademicYearId [int] NULL,
BranchId [int] NULL;

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD CONSTRAINT [FK_Timetable_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD CONSTRAINT [FK_Timetable_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])


-- Add Column BranchId and AcademicYearId in ClassRoomTimingSetAllocation

ALTER TABLE [dbo].[ClassRoomTimingSetAllocation] 
ADD AcademicYearId [int] NULL,
BranchId [int] NULL;

ALTER TABLE [dbo].[ClassRoomTimingSetAllocation]  WITH CHECK ADD CONSTRAINT [FK_ClassRoomTimingSetAllocation_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[ClassRoomTimingSetAllocation]  WITH CHECK ADD CONSTRAINT [FK_ClassRoomTimingSetAllocation_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

-- Add Column AcademicYearId in TimingSet

ALTER TABLE [dbo].[TimingSet] 
ADD AcademicYearId [int] NULL

ALTER TABLE [dbo].[TimingSet]  WITH CHECK ADD CONSTRAINT [FK_TimingSet_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])