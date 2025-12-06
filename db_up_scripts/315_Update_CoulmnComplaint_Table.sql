SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


EXEC sp_rename 'dbo.ComplaintReply.Description', 'Message', 'COLUMN';

