SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[PostComments] ADD [CommentId] [int] NULL;

ALTER TABLE [dbo].[PostComments] WITH CHECK ADD CONSTRAINT [FK_PostComments_PostComments_CommentId] FOREIGN KEY([CommentId])
REFERENCES [dbo].[PostComments] ([Id]);