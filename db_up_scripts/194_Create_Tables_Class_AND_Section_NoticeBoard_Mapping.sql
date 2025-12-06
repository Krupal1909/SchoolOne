SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Add Column AcademicYear in Notice Board
ALTER TABLE [dbo].[NoticeBoard] 
ADD AcademicYearId [int] NULL,
[ApprovedOn][datetime2](7) NULL,
[DocumentJson] [nvarchar](max) NULL,
[Status] [int] NULL CHECK (Status IN (1,2,3));

ALTER TABLE [dbo].[NoticeBoard]  WITH CHECK ADD CONSTRAINT [FK_NoticeBoard_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

-- Create Table NoticeBoardClassMapping
CREATE TABLE [dbo].[NoticeBoardClassMapping] (
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ClassId] [int] NOT NULL,
	[NoticeBoardId] [int] NOT NULL,
 CONSTRAINT [PK_NoticeBoardClassMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, 
OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY] ) ON [PRIMARY]

ALTER TABLE [dbo].[NoticeBoardClassMapping] WITH CHECK ADD CONSTRAINT [FK_NoticeBoardClassMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[NoticeBoardClassMapping] WITH CHECK ADD CONSTRAINT [FK_NoticeBoardClassMapping_NoticeBoard_NoticeBoardId] FOREIGN KEY([NoticeBoardId])
REFERENCES [dbo].[NoticeBoard] ([Id]);



-- Create Table NoticeBoardSectionMapping
CREATE TABLE [dbo].[NoticeBoardSectionMapping] (
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[SectionId] [int] NOT NULL,
	[NoticeBoardId] [int] NOT NULL,
 CONSTRAINT [PK_NoticeBoardSectionMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, 
OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY] ) ON [PRIMARY]

ALTER TABLE [dbo].[NoticeBoardSectionMapping] WITH CHECK ADD CONSTRAINT [FK_NoticeBoardSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id]);

ALTER TABLE [dbo].[NoticeBoardSectionMapping] WITH CHECK ADD CONSTRAINT [FK_NoticeBoardSectionMapping_NoticeBoard_NoticeBoardId] FOREIGN KEY([NoticeBoardId])
REFERENCES [dbo].[NoticeBoard] ([Id]);

-- NoticeBoardStudentAcademicYearMapping Table 
CREATE TABLE [dbo].[NoticeBoardStudentAcademicYearMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[NoticeBoardId] [int] NOT NULL,
 CONSTRAINT [PK_NoticeBoardStudentAcademicYearMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[NoticeBoardStudentAcademicYearMapping]  WITH CHECK ADD CONSTRAINT 
[FK_NoticeBoardStudentAcademicYearMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);

ALTER TABLE [dbo].[NoticeBoardStudentAcademicYearMapping]  WITH CHECK ADD CONSTRAINT 
[FK_NoticeBoardStudentAcademicYearMapping_NoticeBoard_NoticeBoardId] FOREIGN KEY([NoticeBoardId])
REFERENCES [dbo].[NoticeBoard] ([Id]);