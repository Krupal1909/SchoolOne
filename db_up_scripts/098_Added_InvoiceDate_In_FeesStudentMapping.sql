IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'InvoiceDate' AND OBJECT_ID = OBJECT_ID(N'FeesStudentMapping'))
BEGIN
    Alter Table FeesStudentMapping ADD [InvoiceDate] DATE NULL
END
