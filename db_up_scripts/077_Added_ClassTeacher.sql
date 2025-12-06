IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'IsClassTeacher' AND OBJECT_ID = OBJECT_ID(N'Faculty'))
BEGIN
    Alter Table [Faculty] ADD IsClassTeacher BIT DEFAULT 0 NOT NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ClassTeacherOfClassId' AND OBJECT_ID = OBJECT_ID(N'Faculty'))
BEGIN
    Alter Table [Faculty] ADD ClassTeacherOfClassId INT NULL
	ALTER TABLE [dbo].[Faculty]  WITH CHECK ADD  CONSTRAINT [FK_Faculty_Class_ClassTeacherOfClassId] FOREIGN KEY([ClassTeacherOfClassId])
	REFERENCES [dbo].[Class] ([Id])
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ClassTeacherOfSectionId' AND OBJECT_ID = OBJECT_ID(N'Faculty'))
BEGIN
    Alter Table [Faculty] ADD ClassTeacherOfSectionId INT NULL
		ALTER TABLE [dbo].[Faculty]  WITH CHECK ADD  CONSTRAINT [FK_Faculty_Section_ClassTeacherOfSectionId] FOREIGN KEY([ClassTeacherOfSectionId])
	REFERENCES [dbo].[Section] ([Id])
END