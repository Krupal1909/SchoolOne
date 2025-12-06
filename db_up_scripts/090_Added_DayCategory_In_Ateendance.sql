IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'DayCategory' AND OBJECT_ID = OBJECT_ID(N'Attendance'))
BEGIN
    Alter Table Attendance ADD DayCategory INT NULL
END
