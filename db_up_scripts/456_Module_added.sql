SET IDENTITY_INSERT [dbo].[Module] ON 
ALTER TABLE [dbo].[Module] DROP CONSTRAINT [FK_Module_Module_ParentId];

INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (794,N'Download',3,141,N'Download Admit Card',0,1,1,'2025-06-23 11:44:04.0180000',NULL,NULL),
    (795,N'Download',3,139,N'Download Report Card History',0,1,1,'2025-06-23 11:44:38.3540000',NULL,NULL),
    (796,N'User Session Logs',2,441,N'User Session Logs',0,1,1,'2025-06-23 12:36:08.4960000',NULL,NULL),
    (797,N'View',3,796,N'View',0,1,1,'2025-06-23 12:36:28.7460000',NULL,NULL),
    (798,N'Delete',3,796,N'Delete',0,1,1,'2025-06-23 12:36:43.0380000',NULL,NULL),
    (799,N'View Attachment',3,709,N'View Attachment For Sub Topic',0,1,1,'2025-06-23 13:38:08.8800000',NULL,NULL),
    (800,N'Live Exam',3,124,N'Live Exam Right For Exams',0,1,1,'2025-06-23 14:50:54.5620000',NULL,NULL),
    (801,N'Manage',3,372,N'Manage Redirect To Addition Deduction',0,1,1,'2025-06-23 15:54:15.7870000',NULL,NULL);

UPDATE [dbo].[Module] SET IsDeleted = 1 WHERE Id IN (693, 694, 695, 696);

ALTER TABLE [dbo].[Module] WITH CHECK ADD CONSTRAINT [FK_Module_Module_ParentId]
FOREIGN KEY([ParentId]) REFERENCES [dbo].[Module] ([Id]);

SET IDENTITY_INSERT [dbo].[Module] OFF