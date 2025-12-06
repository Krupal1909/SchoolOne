IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'LocationIdsJSON' AND OBJECT_ID = OBJECT_ID(N'OpinionPoll'))
BEGIN
    Alter Table OpinionPoll ADD LocationIdsJSON nvarchar(max) NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'BoardIdsJSON' AND OBJECT_ID = OBJECT_ID(N'OpinionPoll'))
BEGIN
    Alter Table OpinionPoll ADD BoardIdsJSON nvarchar(max) NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'LocationIdsJSON' AND OBJECT_ID = OBJECT_ID(N'Feedback'))
BEGIN
    Alter Table Feedback ADD LocationIdsJSON nvarchar(max) NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'BoardIdsJSON' AND OBJECT_ID = OBJECT_ID(N'Feedback'))
BEGIN
    Alter Table Feedback ADD BoardIdsJSON nvarchar(max) NULL
END