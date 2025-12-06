SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- TimetableClassMapping
CREATE TABLE [dbo].[TimetableClassMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[TimetableId] [int] NULL,
	[ClassId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[TimetableClassMapping] WITH CHECK ADD CONSTRAINT [FK_TimetableClassMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[TimetableClassMapping] WITH CHECK ADD CONSTRAINT [FK_TimetableClassMapping_Timetable_TimetableId] FOREIGN KEY([TimetableId])
REFERENCES [dbo].[Timetable] ([Id]) ON DELETE CASCADE;


-- TimetableSectionMapping
CREATE TABLE [dbo].[TimetableSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[TimetableId] [int] NULL,
	[SectionId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[TimetableSectionMapping] WITH CHECK ADD CONSTRAINT [FK_TimetableSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id]);

ALTER TABLE [dbo].[TimetableSectionMapping] WITH CHECK ADD CONSTRAINT [FK_TimetableSectionMapping_Timetable_TimetableId] FOREIGN KEY([TimetableId])
REFERENCES [dbo].[Timetable] ([Id]) ON DELETE CASCADE;