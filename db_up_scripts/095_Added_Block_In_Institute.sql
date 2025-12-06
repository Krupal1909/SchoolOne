IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Block' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD [Block] NVARCHAR(50) NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'District' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD District NVARCHAR(50) NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'PspCode' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD PspCode NVARCHAR(50) NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'UdiseCode' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD UdiseCode NVARCHAR(50) NULL
END
