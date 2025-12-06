SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- HealthAndMedicalClassMapping Table

CREATE TABLE [dbo].[HealthAndMedicalClassMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[HealthAndMedicalId] [int] NOT NULL,
	[ClassId] [int] NOT NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[HealthAndMedicalClassMapping] WITH CHECK ADD CONSTRAINT [FK_HealthAndMedicalClassMapping_HealthAndMedical_HealthAndMedicalId] 
FOREIGN KEY([HealthAndMedicalId]) REFERENCES [dbo].[HealthAndMedical] ([Id]);

ALTER TABLE [dbo].[HealthAndMedicalClassMapping] WITH CHECK ADD CONSTRAINT [FK_HealthAndMedicalClassMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);