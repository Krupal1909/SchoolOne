
SET IDENTITY_INSERT [dbo].[WorkFlowStatus] ON 

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (22, N'Submitted Late')

SET IDENTITY_INSERT [dbo].[WorkFlowStatus] OFF


SET IDENTITY_INSERT [dbo].[WorkFlowEntityStatusMapping] ON 

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (35, 1, 22)

SET IDENTITY_INSERT [dbo].[WorkFlowEntityStatusMapping] OFF