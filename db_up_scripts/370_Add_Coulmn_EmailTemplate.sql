SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;

ALTER TABLE [dbo].[EmailTemplate] 
ADD [InstituteId] [int] NULL,
    [IsDeleted] [bit] NOT NULL DEFAULT 0,
    [ParentId] [int] NULL;

ALTER TABLE [dbo].[EmailTemplate] 
WITH CHECK ADD CONSTRAINT [FK_EmailTemplate_Institute_InstituteId] 
FOREIGN KEY([InstituteId]) 
REFERENCES [dbo].[Institute] ([Id]);

ALTER TABLE [dbo].[EmailTemplate] 
WITH CHECK ADD CONSTRAINT [FK_EmailTemplate_EmailTemplate_ParentId] 
FOREIGN KEY([ParentId]) 
REFERENCES [dbo].[EmailTemplate] ([Id]);
