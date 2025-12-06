SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- ReservationFormSetting Table

CREATE TABLE [dbo].[ReservationFormSetting](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BranchId] [int] NOT NULL,
	[AcademicYearId] [int] NOT NULL,
	[DocumentJSON] [nvarchar](max) NULL,
	[IsDeleted] [bit] NOT NULL default 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[ReservationFormSetting] WITH CHECK ADD CONSTRAINT [FK_ReservationFormSetting_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[ReservationFormSetting] WITH CHECK ADD CONSTRAINT [FK_ReservationFormSetting_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[ReservationFormSetting]  WITH CHECK ADD CONSTRAINT [FK_ReservationFormSetting_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[ReservationFormSetting]  WITH CHECK ADD CONSTRAINT [FK_ReservationFormSetting_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

-- StudentReservationForm Table

CREATE TABLE [dbo].[StudentReservationForm](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BranchId] [int] NOT NULL,
	[AcademicYearId] [int] NOT NULL,
	[StudentAcademicYearMappingId] [int] NULL,
	[DocumentJSON] [nvarchar](max) NULL,
	[IsDeleted] [bit] NOT NULL default 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[StudentReservationForm] WITH CHECK ADD CONSTRAINT [FK_StudentReservationForm_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[StudentReservationForm] WITH CHECK ADD CONSTRAINT [FK_StudentReservationForm_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[StudentReservationForm] WITH CHECK ADD CONSTRAINT [FK_StudentReservationForm_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);

ALTER TABLE [dbo].[StudentReservationForm]  WITH CHECK ADD CONSTRAINT [FK_StudentReservationForm_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[StudentReservationForm]  WITH CHECK ADD CONSTRAINT [FK_StudentReservationForm_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);