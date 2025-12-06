IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ReferredByReferralCode' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD ReferredByReferralCode nvarchar(50) NULL
END
