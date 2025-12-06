SET IDENTITY_INSERT [dbo].[Module] ON 
ALTER TABLE [dbo].[Module] DROP CONSTRAINT [FK_Module_Module_ParentId];


INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
	 (808,N'Guardian',2,770,N'Guardian Group',0,1,1,'2025-06-24 18:21:49.7920000',NULL,NULL),
     (809,N'View',3,808,N'View Guardian',0,1,1,'2025-06-24 18:22:35.7630000',NULL,NULL),
     (810,N'Delete',3,808,N'Delete Guardian',0,1,1,'2025-06-24 18:23:02.9590000',NULL,NULL),
     (811,N'Edit',3,808,N'Edit Guardian',0,1,1,'2025-06-24 18:23:20.0070000',1,'2025-06-25 10:32:51.0540000'),
     (812,N'Add',3,808,N'Add',0,1,1,'2025-06-24 18:23:39.0920000',NULL,NULL),
     (813,N'Medical Administration',2,770,N'Medical Administration Module Of Mobile',0,1,1,'2025-06-25 10:13:15.6570000',NULL,NULL),
     (814,N'Add',3,813,N'Add Medical Administration',0,1,1,'2025-06-25 10:13:40.4520000',NULL,NULL),
     (815,N'Edit',3,813,N'Edit Medical Administration',1,1,1,'2025-06-25 10:14:29.6440000',NULL,NULL),
     (816,N'Delete',3,813,N'Delete Medical Administration',1,1,1,'2025-06-25 10:15:02.6490000',1,'2025-06-25 10:32:37.6910000'),
     (817,N'View',3,813,N'View Medical Administration',0,1,1,'2025-06-25 10:15:22.0360000',NULL,NULL);
INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
	 (818,N'Student Health Details',2,770,N'Student Health Details Module Of Mobile',0,1,1,'2025-06-25 10:16:22.4580000',NULL,NULL),
     (819,N'Add',3,818,N'Add Student Health Details',0,1,1,'2025-06-25 10:16:47.5240000',NULL,NULL),
     (820,N'Edit',3,818,N'Edit Student Health Details',0,1,1,'2025-06-25 10:17:09.6650000',NULL,NULL),
     (821,N'Delete',3,818,N'Delete Student Health Details',1,1,1,'2025-06-25 10:17:30.2670000',NULL,NULL),
     (822,N'View',3,818,N'View Student Health Details',0,1,1,'2025-06-25 10:17:49.5240000',NULL,NULL),
     (823,N'Student Monthly Health Report',2,770,N'Student Monthly Health Report Module Of Mobile',0,1,1,'2025-06-25 10:19:02.1320000',NULL,NULL),
     (824,N'Student Monthly Study Report',2,770,N'Student Monthly Study Report Module Of Mobile',0,1,1,'2025-06-25 10:19:46.9680000',NULL,NULL);


ALTER TABLE [dbo].[Module] WITH CHECK ADD CONSTRAINT [FK_Module_Module_ParentId]
FOREIGN KEY([ParentId]) REFERENCES [dbo].[Module] ([Id]);

SET IDENTITY_INSERT [dbo].[Module] OFF
     