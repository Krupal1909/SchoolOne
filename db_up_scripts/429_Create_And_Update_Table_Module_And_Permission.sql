SET ANSI_NULLS ON
 
SET QUOTED_IDENTIFIER ON
 
-- Module Table
 
CREATE TABLE [dbo].[Module](
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [Name] [nvarchar](255) NOT NULL,
    [Type] [int] NOT NULL CHECK (Type IN (1,2,3)),
    [ParentId] [int] NULL,
    [Description] [nvarchar](max) NULL,
    [IsDeleted] [bit] NOT NULL default 0,
    [Status] [bit] NOT NULL default 1,
    [CreatedBy] [int] NULL,
    [CreatedOn] [datetime2](7) NULL,
    [UpdatedBy] [int] NULL,
    [UpdatedOn] [datetime2](7) NULL
PRIMARY KEY CLUSTERED
(
    [Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
 
ALTER TABLE [dbo].[Module] WITH CHECK ADD CONSTRAINT [FK_Module_Module_ParentId] FOREIGN KEY([ParentId])
REFERENCES [dbo].[Module] ([Id])
 
ALTER TABLE [dbo].[Module]  WITH CHECK ADD CONSTRAINT [FK_Module_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])
 
ALTER TABLE [dbo].[Module]  WITH CHECK ADD CONSTRAINT [FK_Module_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])
 
-- Permission Table
 
CREATE TABLE [dbo].[Permission](
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [PermissionSetId] [int] NOT NULL,
    [ModuleId] [int] NOT NULL,
    [RoleId] [int] NOT NULL,
    [IsDeleted] [bit] NOT NULL default 0,
    [CreatedBy] [int] NULL,
    [CreatedOn] [datetime2](7) NULL,
    [UpdatedBy] [int] NULL,
    [UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
    [Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
 
 
ALTER TABLE [dbo].[Permission] WITH CHECK ADD CONSTRAINT [FK_Permission_PermissionSet_PermissionSetId] FOREIGN KEY([PermissionSetId])
REFERENCES [dbo].[PermissionSet] ([Id])
 
ALTER TABLE [dbo].[Permission] WITH CHECK ADD CONSTRAINT [FK_Permission_Module_ModuleId] FOREIGN KEY([ModuleId])
REFERENCES [dbo].[Module] ([Id])
 
ALTER TABLE [dbo].[Permission]  WITH CHECK ADD CONSTRAINT [FK_Permission_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])
 
ALTER TABLE [dbo].[Permission]  WITH CHECK ADD CONSTRAINT [FK_Permission_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

-- Update Permission-Set Table

ALTER TABLE [dbo].[PermissionSet] ALTER COLUMN  [AccessJson] [nvarchar](max) NULL;