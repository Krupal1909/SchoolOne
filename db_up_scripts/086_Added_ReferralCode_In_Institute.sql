IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ReferralCode' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD ReferralCode nvarchar(50) NULL
END
