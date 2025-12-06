INSERT INTO [dbo].[DocumentCategory] (
    [Name],
    [Description],
    [IsDeleted],
    [CreatedBy],
    [CreatedOn],
    [UpdatedBy],
    [UpdatedOn],
    [BranchId],
    [AcademicYearId],
    [IsSystemDefault],
    [IsHidden]
) VALUES
    ('Admission Form', NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0),
    ('Policy', NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0),
    ('Electrical Engineering', NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0),
    ('B.SC Computer Science', NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0),
    ('Civil Engineering', NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0),
    ('My Document', NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 1, 1),
    ('Institute Magazine', NULL, 0, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0);
