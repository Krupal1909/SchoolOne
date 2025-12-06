IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'IsRte' AND OBJECT_ID = OBJECT_ID(N'Student'))
BEGIN
    Alter Table Student ADD [IsRte] BIT NOT NULL DEFAULT 0
END
