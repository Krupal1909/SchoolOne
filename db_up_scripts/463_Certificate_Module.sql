SET IDENTITY_INSERT [dbo].[Module] ON 
ALTER TABLE [dbo].[Module] DROP CONSTRAINT [FK_Module_Module_ParentId];

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (826,N'Certificates',2,441,N'Certificates',0,1,1,'2025-07-09 11:27:16.8590000',1,'2025-07-09 11:39:52.4620000'),
    (827,N'Certificate Generate',2,826,N'Certificate Generate',0,1,1,'2025-07-09 11:28:41.8780000',NULL,NULL),
    (828,N'Certificate Generate History',2,826,N'Certificate Generate History',0,1,1,'2025-07-09 11:29:10.9480000',NULL,NULL),
    (829,N'View',3,827,N'View',0,1,1,'2025-07-09 11:30:13.8980000',NULL,NULL),
    (830,N'Generate Academic Certificate',2,827,N'Generate Academic Certificate',0,1,1,'2025-07-09 11:30:45.8800000',1,'2025-07-09 11:41:45.2310000'),
    (831,N'Bonafide Certificate',3,830,N'Bonafide Certificate',0,1,1,'2025-07-09 11:36:11.1290000',NULL,NULL),
    (832,N'Transfer Certificate',3,830,N'Transfer Certificate',0,1,1,'2025-07-09 11:36:37.4640000',NULL,NULL),
    (833,N'School Leaving Certificate',3,830,N'School Leaving Certificate',0,1,1,'2025-07-09 11:37:01.4930000',1,'2025-07-09 12:10:57.8200000'),
    (834,N'First Attempt Certificate',3,830,N'First Attempt Certificate',0,1,1,'2025-07-09 11:37:29.7670000',NULL,NULL),
    (835,N'View',3,828,N'View',0,1,1,'2025-07-09 11:42:52.5230000',NULL,NULL); 

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (836,N'View School Leaving Certificate',3,828,N'View School Leaving Certificate',1,1,1,'2025-07-09 11:43:57.7920000',1,'2025-07-09 11:54:47.9100000'),
    (837,N'View Bonafide Certificate',3,828,N'View Bonafide Certificate',1,1,1,'2025-07-09 11:45:54.5720000',1,'2025-07-09 11:54:54.2490000'),
    (838,N'View First Attempt Certificate',3,828,N'View First Attempt Certificate',1,1,1,'2025-07-09 11:46:19.5100000',1,'2025-07-09 11:55:01.3740000'),
    (839,N'Download Certificate',3,828,N'Download Certificate',0,1,1,'2025-07-09 11:55:38.7180000',NULL,NULL);

ALTER TABLE [dbo].[Module] WITH CHECK ADD CONSTRAINT [FK_Module_Module_ParentId]
FOREIGN KEY([ParentId]) REFERENCES [dbo].[Module] ([Id]);

SET IDENTITY_INSERT [dbo].[Module] OFF


