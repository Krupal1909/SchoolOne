IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'IsWhatsAppNotification' AND OBJECT_ID = OBJECT_ID(N'Institute'))
BEGIN
    Alter Table Institute ADD IsWhatsAppNotification BIT NOT NULL DEFAULT 0
END
