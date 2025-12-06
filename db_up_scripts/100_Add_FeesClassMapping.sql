
/****** Object:  Table [dbo].[FeesClassMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesClassMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesId] [INT] NULL,
	[ClassId] [INT] NULL,
 PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesClassMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesClassMapping_Fees_FeesId] FOREIGN KEY([FeesId])
REFERENCES [dbo].[Fees] ([Id])

ALTER TABLE [dbo].[FeesClassMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesClassMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])