IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'AffiliationNo' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD AffiliationNo NVARCHAR(50) NULL
END