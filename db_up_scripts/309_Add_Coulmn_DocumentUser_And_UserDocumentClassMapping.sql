SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- UserDocument Table

ALTER TABLE [dbo].[UserDocument] 
ADD [LocationId] [int] NULL,	
    [BoardId] [int] NULL;

ALTER TABLE [dbo].[UserDocument] WITH CHECK ADD CONSTRAINT [FK_UserDocument_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id]);

ALTER TABLE [dbo].[UserDocument] WITH CHECK ADD CONSTRAINT [FK_UserDocument_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id]);


-- UserDocumentClassMapping

CREATE TABLE [dbo].[UserDocumentClassMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserDocumentId] [int] NOT NULL,
	[ClassId] [int] NOT NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) 
ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[UserDocumentClassMapping] WITH CHECK ADD CONSTRAINT [FK_UserDocumentClassMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[UserDocumentClassMapping] WITH CHECK ADD CONSTRAINT [FK_UserDocumentClassMapping_UserDocument_UserDocumentId] 
FOREIGN KEY([UserDocumentId]) REFERENCES [dbo].[UserDocument] ([Id]);


