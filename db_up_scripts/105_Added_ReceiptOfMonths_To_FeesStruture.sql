IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ReceiptOfMonths' AND OBJECT_ID = OBJECT_ID(N'FeesStructure'))
BEGIN
    Alter Table FeesStructure ADD [ReceiptOfMonths] NVARCHAR(255)
END
