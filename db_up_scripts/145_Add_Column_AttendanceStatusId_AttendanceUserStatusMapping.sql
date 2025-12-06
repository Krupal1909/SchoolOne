SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column AttendanceStatusId in AttendanceUserStatusMapping

ALTER TABLE [dbo].[AttendanceUserStatusMapping]
ADD AttendanceStatusId [int] NULL;

ALTER TABLE [dbo].[AttendanceUserStatusMapping]  WITH CHECK ADD CONSTRAINT [FK_AttendanceUserStatusMapping_AttendanceStatus_AttendanceStatusId] 
FOREIGN KEY([AttendanceStatusId])
REFERENCES [dbo].[AttendanceStatus] ([Id])
