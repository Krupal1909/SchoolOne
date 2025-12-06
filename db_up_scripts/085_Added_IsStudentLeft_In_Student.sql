IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'IsStudentLeft' AND OBJECT_ID = OBJECT_ID(N'Student'))
BEGIN
    Alter Table [Student] ADD IsStudentLeft BIT DEFAULT 0 NOT NULL
END