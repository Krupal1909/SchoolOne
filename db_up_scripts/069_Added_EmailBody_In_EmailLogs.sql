IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'EmailBody' AND OBJECT_ID = OBJECT_ID(N'EmailLogs'))
BEGIN
    Alter Table EmailLogs ADD EmailBody nvarchar(max) NULL
END
