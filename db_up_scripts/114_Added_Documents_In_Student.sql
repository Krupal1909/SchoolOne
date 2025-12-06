IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Documents' AND OBJECT_ID = OBJECT_ID(N'Student'))
BEGIN
    Alter Table Student ADD [Documents] NVARCHAR(MAX)
END
