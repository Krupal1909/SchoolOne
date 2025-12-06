SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Student] ADD [RelationId] [int] NULL;

ALTER TABLE [dbo].[Student] WITH CHECK ADD CONSTRAINT [FK_Student_Relation_RelationId] FOREIGN KEY([RelationId])
REFERENCES [dbo].[Relation] ([Id]);