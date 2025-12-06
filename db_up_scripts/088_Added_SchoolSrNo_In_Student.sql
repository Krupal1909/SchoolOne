IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'SchoolSrNo' AND OBJECT_ID = OBJECT_ID(N'Student'))
BEGIN
    Alter Table Student ADD SchoolSrNo NVARCHAR(50) NULL
END