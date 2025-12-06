IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'AffiliationNo' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD AffiliationNo NVARCHAR(50) NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'BankAccountNumber' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD BankAccountNumber NVARCHAR(50) NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'BankIfscCode' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD BankIfscCode NVARCHAR(50) NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'BankName' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD BankName NVARCHAR(50) NULL
END
