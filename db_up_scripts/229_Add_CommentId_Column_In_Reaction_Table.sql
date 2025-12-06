SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Reactions] ADD [CommentId] [int] NULL;

ALTER TABLE [dbo].[Reactions]  WITH CHECK ADD CONSTRAINT [FK_Reactions_Reactions_CommentId] FOREIGN KEY([CommentId])
REFERENCES [dbo].[Reactions] ([Id]);