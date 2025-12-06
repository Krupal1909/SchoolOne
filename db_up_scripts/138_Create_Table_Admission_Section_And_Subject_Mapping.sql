SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Create Table AdmissionSectionMapping
CREATE TABLE [dbo].[AdmissionSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AdmissionId] [int] NOT NULL,
	[SectionId] [int] NULL,
 CONSTRAINT [PK_AdmissionSectionMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[AdmissionSectionMapping] WITH CHECK ADD CONSTRAINT [FK_AdmissionSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[AdmissionSectionMapping] CHECK CONSTRAINT [FK_AdmissionSectionMapping_Section_SectionId]

ALTER TABLE [dbo].[AdmissionSectionMapping] WITH CHECK ADD CONSTRAINT [FK_AdmissionSectionMapping_Admission_AdmissionId] FOREIGN KEY([AdmissionId])
REFERENCES [dbo].[Admission] ([Id])

ALTER TABLE [dbo].[AdmissionSectionMapping] CHECK CONSTRAINT [FK_AdmissionSectionMapping_Admission_AdmissionId]


-- Create Table AdmissionSubjectMapping
CREATE TABLE [dbo].[AdmissionSubjectMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AdmissionId] [int] NOT NULL,
	[SubjectId] [int] NULL,
 CONSTRAINT [PK_AdmissionSubjectMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[AdmissionSubjectMapping] WITH CHECK ADD CONSTRAINT [FK_AdmissionSubjectMapping_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[AdmissionSubjectMapping] CHECK CONSTRAINT [FK_AdmissionSubjectMapping_Subject_SubjectId]

ALTER TABLE [dbo].[AdmissionSubjectMapping] WITH CHECK ADD CONSTRAINT [FK_AdmissionSubjectMapping_Admission_AdmissionId] FOREIGN KEY([AdmissionId])
REFERENCES [dbo].[Admission] ([Id])

ALTER TABLE [dbo].[AdmissionSubjectMapping] CHECK CONSTRAINT [FK_AdmissionSubjectMapping_Admission_AdmissionId]


