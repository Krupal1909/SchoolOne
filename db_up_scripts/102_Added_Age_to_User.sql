IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Age' AND OBJECT_ID = OBJECT_ID(N'UserProfile'))
BEGIN
    Alter Table UserProfile ADD [Age] INT NULL
END
