INSERT INTO [dbo].[UserDocumentType] (
    [Name],
    [CreatedBy],
    [IsDeleted],
    [CreatedOn],
    [UpdatedBy],
    [UpdatedOn],
    [BranchId],
    [IsSystemDefault]
) VALUES
    ('Other', NULL, 0, NULL, NULL, NULL, NULL, 1),
    ('Rent Agreement', NULL, 0, NULL, NULL, NULL, NULL, 1),
    ('Electricity Bill', NULL, 0,  NULL, NULL, NULL, NULL, 1),
    ('Driving License', NULL, 0,  NULL, NULL, NULL, NULL, 1),
    ('RC Book', NULL, 0,  NULL, NULL, NULL, NULL, 1),
    ('Housing Index Copy', NULL, 0, NULL,  NULL, NULL, NULL, 1);
