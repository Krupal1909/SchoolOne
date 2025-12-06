IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'IsSsp' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD IsSsp BIT NOT NULL DEFAULT 0
END