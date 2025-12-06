SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- UserOpinion Table

ALTER TABLE [dbo].[UserFeedback] ADD [Status] [int] NOT NULL default 0;
ALTER TABLE [dbo].[FeedbackAnswer] ADD [UserFeedbackId] [int] NULL;

ALTER TABLE [dbo].[FeedbackAnswer] WITH CHECK ADD CONSTRAINT [FK_FeedbackAnswer_UserFeedback_UserFeedbackId] FOREIGN KEY([UserFeedbackId])
REFERENCES [dbo].[UserFeedback] ([Id]);
