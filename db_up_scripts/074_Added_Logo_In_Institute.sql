IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Logo' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD Logo nvarchar(max) NULL
END