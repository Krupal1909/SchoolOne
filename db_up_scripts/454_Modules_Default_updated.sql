SET IDENTITY_INSERT [dbo].[Module] ON 
ALTER TABLE [dbo].[Module] DROP CONSTRAINT [FK_Module_Module_ParentId];

INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
	 (739,N'Fees Category',2,252,N'Fees Category module',0,1,1,'2025-06-19 10:59:57.6920000',NULL,NULL),
	 (740,N'View',3,739,N'View Fees Category',0,1,1,'2025-06-19 11:01:44.4200000',NULL,NULL),
	 (741,N'Manage',3,NULL,N'Manage Fees Category',1,1,1,'2025-06-19 11:09:00.2590000',1,'2025-06-19 11:10:11.5680000'),
	 (742,N'Manage',3,739,N'ManageFees Category',0,1,1,'2025-06-19 11:11:01.2980000',NULL,NULL),
	 (743,N'Gate Pass Scan',2,743,N'Gate Pass Scan ',1,1,1,'2025-06-19 11:17:06.6490000',1,'2025-06-19 11:19:20.3880000'),
	 (744,N'Gate Pass Scan',2,441,N'Gate Pass Scan',1,1,1,'2025-06-19 11:22:38.9670000',1,'2025-06-19 11:24:16.0380000'),
	 (745,N'Gate Pass Generate',2,441,N'Gate Pass Generate',1,1,1,'2025-06-19 11:23:39.4570000',1,'2025-06-19 11:24:08.0520000'),
	 (746,N'Gate Pass Scan',2,482,N'Gate Pass Scan',1,1,1,'2025-06-19 11:24:45.2330000',1,'2025-06-19 11:25:08.4920000'),
	 (747,N'Scan',3,482,N'Gate Pass Scan',0,1,1,'2025-06-19 11:26:02.6930000',1,'2025-06-19 11:29:34.5870000'),
	 (748,N'Generate',3,482,N'Gate Pass Generate',0,1,1,'2025-06-19 11:27:39.3430000',1,'2025-06-19 11:29:25.1510000');

INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
	 (749,N'View Chart',3,490,N'View Chart ',0,1,1,'2025-06-19 11:33:46.3320000',NULL,NULL),
	 (750,N' Syllabus Upload',1,36,N' Syllabus Upload',0,1,1,'2025-06-19 11:39:32.8880000',NULL,NULL),
	 (751,N'View',3,750,N'View Syllabus Upload',0,1,1,'2025-06-19 11:40:54.0220000',NULL,NULL),
	 (752,N'Edit',2,750,N'Edit Syllabus Upload',0,1,1,'2025-06-19 11:42:00.6620000',1,'2025-06-19 11:43:45.0700000'),
	 (753,N'Delete',2,750,N'Delete Syllabus Upload',0,1,1,'2025-06-19 11:44:22.9190000',NULL,NULL),
	 (754,N'Upload',2,750,N'Upload Syallbus',0,1,1,'2025-06-19 11:44:43.7330000',NULL,NULL),
	 (755,N'View Attachment',2,750,N'View Attachment Of Syallbus Upload',0,1,1,'2025-06-19 11:45:15.6870000',NULL,NULL),
	 (756,N'View Status',2,514,N'View Status',0,1,1,'2025-06-19 11:49:52.5860000',1,'2025-06-19 11:50:42.3240000'),
	 (757,N'Download',3,546,N'Download Report',0,1,1,'2025-06-19 12:20:07.0320000',NULL,NULL),
	 (758,N'Fees Collection',1,246,N'Fees Collection Report',0,1,1,'2025-06-19 12:49:43.5440000',NULL,NULL);
	 
INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
	 (759,N'View',2,758,N'View Fees Collection',0,1,1,'2025-06-19 12:50:40.9920000',NULL,NULL),
	 (760,N'View Fees',2,758,N'View Fees Collection Report',0,1,1,'2025-06-19 12:51:20.3610000',NULL,NULL),
	 (761,N'Download Ledger',2,758,N'Download Ledger',0,1,1,'2025-06-19 12:51:44.1230000',NULL,NULL),
	 (762,N'View Fees Receipt',3,760,N'View Fees Receipt',0,1,1,'2025-06-19 12:52:54.0610000',NULL,NULL),
	 (763,N'Additional Discount',3,760,N'Additional Discount',0,1,1,'2025-06-19 12:53:44.9410000',NULL,NULL),
	 (764,N'Change Password',3,216,N'Parent Change Password',0,1,1,'2025-06-19 13:48:55.4630000',NULL,NULL),
	 (765,N'Add',3,504,N'Add Medical Administration',0,1,1,'2025-06-19 17:44:13.0680000',NULL,NULL);

ALTER TABLE [dbo].[Module] WITH CHECK ADD CONSTRAINT [FK_Module_Module_ParentId]
FOREIGN KEY([ParentId]) REFERENCES [dbo].[Module] ([Id]);

SET IDENTITY_INSERT [dbo].[Module] OFF