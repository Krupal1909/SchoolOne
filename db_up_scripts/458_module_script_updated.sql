SET IDENTITY_INSERT [dbo].[Module] ON 
ALTER TABLE [dbo].[Module] DROP CONSTRAINT [FK_Module_Module_ParentId];


INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (802,N'Convert To Manual Fee',3,760,N'Convert To Manual Fee Right',0,1,1,'2025-06-23 18:15:45.6520000',NULL,NULL),
    (803,N'Cancel Fee',3,760,N'Cancel Fee Right For View Fees',0,1,1,'2025-06-23 18:17:03.8920000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (804,N'View Fees Invoice',3,760,N'View Fees Invoice Rights For View Fees',0,1,1,'2025-06-23 18:34:32.8460000',NULL,NULL),
    (805,N'Download Fees Invoice',3,760,N'Download Fees Invoice Rights For View Fees',0,1,1,'2025-06-23 18:35:26.2800000',NULL,NULL),
    (806,N'Exit Group',3,548,N'Exit Group Rights For Chat',0,1,1,'2025-06-23 18:43:02.1110000',NULL,NULL),
    (807,N'Delete Group',3,548,N'Delete Group Right For Chat',0,1,1,'2025-06-23 18:43:38.4180000',NULL,NULL);

	 
ALTER TABLE [dbo].[Module] WITH CHECK ADD CONSTRAINT [FK_Module_Module_ParentId]
FOREIGN KEY([ParentId]) REFERENCES [dbo].[Module] ([Id]);

SET IDENTITY_INSERT [dbo].[Module] OFF
