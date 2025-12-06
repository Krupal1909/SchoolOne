IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Description' AND OBJECT_ID = OBJECT_ID(N'ChatGroup'))
BEGIN
    Alter Table ChatGroup ADD [Description] NVARCHAR(MAX) NULL
END
