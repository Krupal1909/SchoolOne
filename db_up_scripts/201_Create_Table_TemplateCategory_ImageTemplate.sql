SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- TemplateCategory Table

CREATE TABLE [dbo].[TemplateCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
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

ALTER TABLE [dbo].[TemplateCategory]  WITH CHECK ADD CONSTRAINT [FK_TemplateCategory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[TemplateCategory]  WITH CHECK ADD CONSTRAINT [FK_TemplateCategory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


-- ImageCategory Table

CREATE TABLE [dbo].[ImageTemplate](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
	[Description] [nvarchar](max) NULL,
	[DocumentJson] [nvarchar](max) NULL,
	[TemplateCategoryId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL default 0,
	[IsActive] [bit] NOT NULL default 1,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[ImageTemplate] WITH CHECK ADD CONSTRAINT [FK_ImageTemplate_User_TemplateCategoryId] FOREIGN KEY([TemplateCategoryId])
REFERENCES [dbo].[TemplateCategory] ([Id]);

ALTER TABLE [dbo].[ImageTemplate]  WITH CHECK ADD CONSTRAINT [FK_ImageTemplate_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[ImageTemplate]  WITH CHECK ADD CONSTRAINT [FK_ImageTemplate_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
