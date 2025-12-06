-- Removed Module Superstar Forom Users Group

UPDATE [dbo].[Module]
SET 
	[IsDeleted] = 1,
	[UpdatedBy] = 1,
    [UpdatedOn] = SYSDATETIME()
WHERE Id IN (640, 641, 642);

-- InActive FeesCollection From Student Module

UPDATE [dbo].[Module]
SET
	[Status] = 0,
	[UpdatedBy] = 1,
    [UpdatedOn] = SYSDATETIME()
WHERE Id IN (645, 726, 727, 728, 729, 730, 731, 732, 733, 734, 735)