-- Update IsActive in [User] table from Admin table
UPDATE [dbo].[User]
SET [IsActive] = (SELECT [IsActive] FROM [dbo].[Admin] WHERE [Admin].[UserId] = [User].[Id])
WHERE EXISTS (SELECT 1 FROM [dbo].[Admin] WHERE [Admin].[UserId] = [User].[Id]);

-- Update IsActive in [User] table from Principal table
UPDATE [dbo].[User]
SET [IsActive] = (SELECT [IsActive] FROM [dbo].[Principal] WHERE [Principal].[UserId] = [User].[Id])
WHERE EXISTS (SELECT 1 FROM [dbo].[Principal] WHERE [Principal].[UserId] = [User].[Id]);

-- Update IsActive in [User] table from Faculty table
UPDATE [dbo].[User]
SET [IsActive] = (SELECT [IsActive] FROM [dbo].[Faculty] WHERE [Faculty].[UserId] = [User].[Id])
WHERE EXISTS (SELECT 1 FROM [dbo].[Faculty] WHERE [Faculty].[UserId] = [User].[Id]);

-- Update IsActive in [User] table from Driver table
UPDATE [dbo].[User]
SET [IsActive] = (SELECT [IsActive] FROM [dbo].[Driver] WHERE [Driver].[UserId] = [User].[Id])
WHERE EXISTS (SELECT 1 FROM [dbo].[Driver] WHERE [Driver].[UserId] = [User].[Id]);
