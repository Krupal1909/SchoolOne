
UPDATE [dbo].[Module]
SET [Type] = 2
WHERE Id = 762;


UPDATE [dbo].[Module]
SET ParentId = 762
WHERE Id IN (803, 804, 805);
