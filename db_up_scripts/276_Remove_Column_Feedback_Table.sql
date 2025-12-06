SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- School Authorities Table
ALTER TABLE Feedback DROP COLUMN [Type];
ALTER TABLE [dbo].[FeedbackQuestion] ADD [Type] [nvarchar](100) NULL;