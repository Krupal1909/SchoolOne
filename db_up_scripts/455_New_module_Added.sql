SET IDENTITY_INSERT [dbo].[Module] ON 
ALTER TABLE [dbo].[Module] DROP CONSTRAINT [FK_Module_Module_ParentId];

INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (766,N'Move Students',3,151,N'Move Students',0,1,1,'2025-06-20 11:14:48.4340000',NULL,NULL),
    (767,N'View Study Material',3,107,N'View Study Material',0,1,1,'2025-06-20 13:25:51.2830000',NULL,NULL),
    (768,N'Print',3,26,N'Print Rights For Admission Inquiry',0,1,1,'2025-06-20 15:30:25.1800000',NULL,NULL),
    (769,N'View Circular',3,467,N'View Circular',0,1,1,'2025-06-20 16:13:39.3880000',1,'2025-06-20 16:26:23.0870000'),
    (770,N'Mobile Modules',1,NULL,N'Mobile Modules',0,1,1,'2025-06-20 16:22:50.5300000',NULL,NULL),
    (771,N'Lost Found',2,770,N'Lost Found Module',0,1,1,'2025-06-20 16:23:55.0230000',NULL,NULL),
    (772,N'Add',3,771,N'Add Lost Found',0,1,1,'2025-06-20 16:25:15.0890000',1,'2025-06-20 16:33:15.4200000'),
    (773,N'Edit',3,771,N'Edit Lost Found',0,1,1,'2025-06-20 16:25:46.2860000',1,'2025-06-20 16:34:04.3410000'),
    (774,N'Delete',3,771,N'Delete Lost Found',0,1,1,'2025-06-20 16:26:15.3310000',1,'2025-06-20 16:34:20.8110000'),
    (775,N'View',3,771,N'View Lost Found',0,1,1,'2025-06-20 16:26:37.7020000',1,'2025-06-20 16:34:31.6660000');

INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (776,N'Reminder',2,770,N'Reminder Module',0,1,1,'2025-06-20 16:32:28.7920000',NULL,NULL),
    (777,N'Add',3,776,N'Add Reminder ',0,1,1,'2025-06-20 16:33:00.3780000',NULL,NULL),
    (778,N'Edit',3,776,N'Edit Reminder',0,1,1,'2025-06-20 16:34:48.3910000',NULL,NULL),
    (779,N'Delete',3,776,N'Delete Reminder',0,1,1,'2025-06-20 16:35:12.2080000',NULL,NULL),
    (780,N'View ',3,776,N'View Reminder',0,1,1,'2025-06-20 16:35:31.8620000',NULL,NULL),
    (781,N'My Bank Account',2,770,N'My Bank Account Module',0,1,1,'2025-06-20 16:36:08.5280000',NULL,NULL),
    (782,N'Add',3,781,N'Add My Bank Account',0,1,1,'2025-06-20 16:37:14.3280000',NULL,NULL),
    (783,N'Edit',3,781,N'Edit My Bank Account',0,1,1,'2025-06-20 16:37:46.8160000',NULL,NULL),
    (784,N'Delete',3,781,N'Delete My Bank Account',0,1,1,'2025-06-20 16:38:18.5460000',NULL,NULL),
    (785,N'View',3,781,N'View My Bank Account',0,1,1,'2025-06-20 16:40:26.9850000',NULL,NULL);

INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (786,N'Other Address',2,770,N'Other Address Module',0,1,1,'2025-06-20 16:41:15.1060000',NULL,NULL),
    (787,N'Add',3,786,N'Add Other Address',0,1,1,'2025-06-20 16:41:36.7830000',NULL,NULL),
    (788,N'Edit',3,786,N'Edit Other Address',0,1,1,'2025-06-20 16:41:59.0750000',NULL,NULL),
    (789,N'Delete',3,786,N'Delete Other Address',0,1,1,'2025-06-20 16:42:30.9490000',NULL,NULL),
    (790,N'View',3,786,N'View Other Address',0,1,1,'2025-06-20 16:47:25.6550000',NULL,NULL),
    (791,N'Greetings',2,770,N'Greetings Module',0,1,1,'2025-06-20 16:50:24.8690000',NULL,NULL),
    (792,N'Share V-Card',2,770,N'Share V-Card Module',0,1,1,'2025-06-20 16:50:45.8750000',NULL,NULL),
    (793,N'Geo Tag',2,770,N'Geo Tag Module',0,1,1,'2025-06-20 16:51:11.4750000',NULL,NULL);

ALTER TABLE [dbo].[Module] WITH CHECK ADD CONSTRAINT [FK_Module_Module_ParentId]
FOREIGN KEY([ParentId]) REFERENCES [dbo].[Module] ([Id]);

SET IDENTITY_INSERT [dbo].[Module] OFF