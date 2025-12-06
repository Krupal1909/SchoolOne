IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'IsVisibleToUser' AND OBJECT_ID = OBJECT_ID(N'UserDocument'))
BEGIN
    Alter Table [UserDocument] ADD IsVisibleToUser BIT DEFAULT 0 NOT NULL
END