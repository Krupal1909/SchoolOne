/****** Object:  Table [dbo].[AcademicYear]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AcademicYear](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](100) NOT NULL,
	[StartDate] [date] NULL,
	[EndDate] [date] NULL,
	[BranchId] [int] NULL,
	[CrmBranchId] [int] NULL,
	[IsDefault] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_AcademicYear] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[AdditionDeduction]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AdditionDeduction](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AdditionDeductionSetId] [int] NOT NULL,
	[Name] [nvarchar](100) NOT NULL,
	[Amount] [decimal](18, 2) NOT NULL,
	[IsAddition] [bit] NOT NULL,
	[CanChangeAmount] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[AdditionDeductionSet]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AdditionDeductionSet](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](100) NOT NULL,
	[UserRoleId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Admin]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Admin](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserProfileId] [int] NULL,
	[QualificationId] [int] NULL,
	[DepartmentalWorkId] [int] NULL,
	[FirstName] [nvarchar](100) NULL,
	[LastName] [nvarchar](100) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Agent]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Agent](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AgentCategoryId] [int] NULL,
	[Name] [nvarchar](255) NOT NULL,
	[About] [nvarchar](max) NULL,
	[Email] [nvarchar](255) NULL,
	[ContactNumber] [nvarchar](255) NULL,
	[Address] [nvarchar](255) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[AgentCategory]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AgentCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[ApplicationForm]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ApplicationForm](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](250) NULL,
	[FormUrl] [nvarchar](250) NULL,
	[IsPaid] [bit] NOT NULL,
	[Amount] [int] NULL,
	[CrmBranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Assignment]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Assignment](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[CategoryId] [int] NULL,
	[AssignmentNo] [nvarchar](100) NULL,
	[Title] [nvarchar](255) NULL,
	[ClassId] [int] NULL,
	[SubjectId] [int] NULL,
	[LocationId] [int] NULL,
	[BoardId] [int] NULL,
	[Introduction] [nvarchar](max) NULL,
	[Task] [nvarchar](max) NULL,
	[Submission] [nvarchar](max) NULL,
	[Deadline] [nvarchar](max) NULL,
	[Assessment] [nvarchar](max) NULL,
	[DueDate] [date] NULL,
	[AttachmentsJson] [nvarchar](max) NULL,
	[ScoreOutOf] [float] NULL,
	[IsForSpecificStudent] [bit] NOT NULL DEFAULT 0,
	[Visibility] [bit] NULL,
	[AcademicYearId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[AssignmentSubmission]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AssignmentSubmission](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AssignmentId] [int] NULL,
	[StudentAcademicYearMappingId] [int] NULL,
	[Comment] [nvarchar](max) NULL,
	[AttachmentsJson] [nvarchar](max) NOT NULL,
	[SubmittedOn] [date] NULL,
	[IsOverwritten] [bit] NOT NULL,
	[Score] [float] NULL,
	[Feedback] [nvarchar](max) NULL,
	[IsNewSubmission] [bit] NULL,
	[IsDraft] [bit] NULL,
	[IsPublish] [bit] NULL,
	[BranchId] [int] NULL,
    [WorkFlowStatusId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[AssignmentType]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AssignmentType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](100) NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_AssignmentType] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[AssignmentSectionMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AssignmentSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AssignmentId] [int] NULL,
	[SectionId] [int] NULL,
 CONSTRAINT [PK_AssignmentSectionMapping] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


/****** Object:  Table [dbo].[AssignmentStudentMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AssignmentStudentMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AssignmentId] [int] NULL,
	[StudentAcademicYearMappingId] [int] NULL,
 CONSTRAINT [PK_AssignmentStudentMapping] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


/****** Object:  Table [dbo].[Attendance]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Attendance](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ClassId] [int] NULL,
	[SectionId] [int] NULL,
	[SubjectId] [int] NULL,
	[LocationId] [int] NULL,
	[Date] [date] NULL,
	[TimeSlotInString] [nvarchar](100) NULL,
	[Note] [nvarchar](500) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[AttendanceUserStatusMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AttendanceUserStatusMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AttendanceId] [int] NULL,
	[UserId] [int] NULL,
	[Status] [int] NULL,
	[Note] [nvarchar](250) NULL,
	[Point] [float] NULL,
	[BranchId] [int] NULL,
	[AcademicYearId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[BeaconGateway]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[BeaconGateway](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](50) NOT NULL,
	[MacAddress] [nvarchar](50) NOT NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[BeaconHistoricalData]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[BeaconHistoricalData](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[GatewayMacAddress] [nvarchar](255) NOT NULL,
	[TimeStamp] [datetime2](7) NULL,
	[Latitude] [nvarchar](255) NULL,
	[Longitude] [nvarchar](255) NULL,
	[BeaconId] [nvarchar](255) NULL,
	[BeaconRSSI] [nvarchar](255) NULL,
	[BeaconBattery] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[BranchId] [int] NULL,
	[UserId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Book]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Book](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NOT NULL,
	[IsbnNo] [nvarchar](50) NULL,
	[CategoryId] [int] NULL,
	[PublicationId] [int] NULL,
	[AuthorId] [int] NULL,
	[UserId] [int] NULL,
	[Price] [float] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[BookAuthor]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[BookAuthor](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](100) NOT NULL,
	[Address] [nvarchar](max) NULL,
	[Email] [nvarchar](100) NULL,
	[Phone] [nvarchar](100) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[BookCategory]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[BookCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](100) NOT NULL,
	[Description] [nvarchar](500) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[BookPublication]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[BookPublication](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](100) NOT NULL,
	[Address] [nvarchar](max) NULL,
	[Email] [nvarchar](100) NULL,
	[Phone] [nvarchar](100) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[BookReview]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[BookReview](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NOT NULL,
	[BookId] [int] NOT NULL,
	[Rating] [float] NULL,
	[Review] [nvarchar](max) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[BookTransaction]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[BookTransaction](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BookId] [int] NOT NULL,
	[UserId] [int] NOT NULL,
	[DueDate] [date] NOT NULL,
	[ReturnedOn] [datetime2](7) NULL,
	[Fine] [int] NULL,
	[Status] [nvarchar](50) NOT NULL,
	[IsReturned] [bit] NOT NULL,
	[IsReviewed] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Branch]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Branch](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserProfileId] [int] NULL,
	[InstituteId] [int] NULL,
	[Name] [nvarchar](255) NULL,
	[SetupAssistantJson] [nvarchar](max) NULL,
	[IsDefault] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Calendar]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Calendar](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](255) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[StartDate] [date] NOT NULL,
	[StartTime] [nvarchar](255) NULL,
	[EndDate] [date] NULL,
	[EndTime] [nvarchar](255) NULL,
	[IsAllDay] [bit] NULL,
	[Category] [nvarchar](255) NULL,
	[BranchId] [int] NULL,
	[UserId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[CertificateHistory]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[CertificateHistory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[EventId] [int] NOT NULL,
	[Status] [nvarchar](100) NULL,
	[FileUrl] [nvarchar](max) NULL,
	[FileName] [nvarchar](250) NULL,
	[TemplateId] [int] NULL,
	[UserRoleIdsJOSN] [nvarchar](max) NULL,
	[UserIdsJSON] [nvarchar](max) NULL,
	[ClassIdsJSON] [nvarchar](max) NULL,
	[SectionIdsJSON] [nvarchar](max) NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Class]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Class](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NOT NULL,
	[Code] [nvarchar](100) NULL,
	[IsMultiSection] [bit] NOT NULL,
	[IsDayWiseAttendance] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[ClassRoom]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ClassRoom](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[RoomNo] [nvarchar](250) NULL,
	[LocationId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[ClassSectionMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ClassSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[SectionId] [int] NOT NULL,
	[ClassId] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[ClassSubjectMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ClassSubjectMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[SubjectId] [int] NOT NULL,
	[ClassId] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[ClientQuery]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ClientQuery](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[TicketId] [nvarchar](250) NULL,
	[Subject] [nvarchar](250) NULL,
	[Description] [nvarchar](250) NULL,
	[Remark] [nvarchar](250) NULL,
	[WorkFlowStatusId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Complaint]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Complaint](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ComplaintByUserId] [int] NULL,
	[ComplaintToUserId] [int] NULL,
	[ComplaintAgainstUserId] [int] NULL,
	[ComplaintUniqueId] [nvarchar](50) NULL,
	[Title] [nvarchar](500) NULL,
	[Description] [nvarchar](max) NULL,
	[AttachmentJson] [nvarchar](max) NULL,
	[WorkFlowStatusId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[ComplaintComment]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ComplaintComment](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ComplaintId] [int] NULL,
	[CommentByUserId] [int] NULL,
	[Comment] [nvarchar](500) NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[CrmBranch]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[CrmBranch](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserProfileId] [int] NULL,
	[Name] [nvarchar](100) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[CrmCounsellor]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[CrmCounsellor](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserProfileId] [int] NULL,
	[QualificationId] [int] NULL,
	[FirstName] [nvarchar](100) NULL,
	[LastName] [nvarchar](100) NULL,
	[CrmBranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[DailyExpense]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[DailyExpense](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](250) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Category] [nvarchar](250) NULL,
	[Date] [date] NOT NULL,
	[ExpenseJSON] [nvarchar](max) NOT NULL,
	[Total] [decimal](18, 2) NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[DashboardConfig]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[DashboardConfig](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserRoleId] [int] NULL,
	[ConfigJson] [bit] NOT NULL,
 CONSTRAINT [PK_DashboardConfig] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[DepartmentalWork]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[DepartmentalWork](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](250) NULL,
	[IsDeleted] [bit] NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_DepartmentalWork] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Discount]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Discount](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](250) NOT NULL,
	[Type] [nvarchar](50) NOT NULL,
	[Value] [int] NOT NULL,
	[CouponCode] [nvarchar](50) NULL,
	[ExpireOn] [date] NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[DiscountStudentMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[DiscountStudentMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[DiscountId] [int] NOT NULL,
	[StudentId] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Driver]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Driver](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserProfileId] [int] NULL,
	[FirstName] [nvarchar](100) NULL,
	[LastName] [nvarchar](100) NULL,
	[LicenseNumber] [nvarchar](255) NULL,
	[LicenseValidFrom] [datetime2](7) NULL,
	[LicenseValidTill] [datetime2](7) NULL,
	[IssueCenter] [nvarchar](255) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[EmailDetails]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[EmailDetails](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[From] [int] NULL,
	[To] [nvarchar](255) NULL,
	[FromEmailId] [nvarchar](255) NULL,
	[Subject] [nvarchar](255) NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[Attachment] [bit] NULL,
	[AttachmentJson] [nvarchar](max) NULL,
	[IsDeleted] [bit] NOT NULL,
	[Body] [nvarchar](max) NULL,
	[MarkedForJson] [nvarchar](max) NULL,
	[StarredForJson] [nvarchar](max) NULL,
	[DeletedForJson] [nvarchar](max) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[EmailLogs]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[EmailLogs](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[From] [nvarchar](255) NULL,
	[To] [nvarchar](255) NULL,
	[EmailSubject] [nvarchar](255) NULL,
	[Status] [nvarchar](255) NULL,
	[IsFail] [bit] NULL,
	[FailReason] [nvarchar](255) NULL,
	[Date] [datetime2](7) NULL,
	[BranchId] [int] NULL,
	[InstituteId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[EmailTemplate]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[EmailTemplate](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
	[Module] [nvarchar](255) NULL,
	[Html] [nvarchar](max) NULL,
	[BranchId] [int] NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[EmailSubject] [nvarchar](255) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Event]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Event](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](250) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Category] [nvarchar](100) NULL,
	[StartDate] [date] NOT NULL,
	[StartTime] [nvarchar](100) NULL,
	[EndDate] [date] NOT NULL,
	[EndTime] [nvarchar](100) NULL,
	[Location] [nvarchar](max) NULL,
	[IsForAllUser] [bit] NOT NULL,
	[UserIdsJSON] [nvarchar](max) NOT NULL,
	[UserRoleIdsJSON] [nvarchar](max) NULL,
	[ClassIdsJSON] [nvarchar](max) NULL,
	[SectionIdsJSON] [nvarchar](max) NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Exam]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Exam](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ExamTypeId] [int] NULL,
	[Name] [nvarchar](255) NOT NULL,
	[Date] [date] NULL,
	[StartTimeInFloat] [float] NULL,
	[EndTimeInFloat] [float] NULL,
	[StartTimeInString] [nvarchar](50) NULL,
	[EndTimeInString] [nvarchar](50) NULL,
	[DurationInMinutes] [int] NULL,
	[ClassId] [int] NULL,
	[SubjectId] [int] NULL,
	[LocationId] [int] NULL,
	[TotalMarks] [int] NULL,
	[PassingMarks] [int] NULL,
	[GradeSetId] [int] NULL,
	[WorkFlowStatusId] [int] NULL,
	[Instructions] [nvarchar](max) NULL,
	[IsOnline] [bit] NOT NULL,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[ExamMark]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ExamMark](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ExamId] [int] NOT NULL,
	[StudentYearMappingId] [int] NULL,
	[AchievedMarks] [float] NULL,
	[IsRevealed] [bit] NOT NULL,
	[Grade] [nvarchar](255) NULL,
	[WorkFlowStatusId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[ExamQuestion]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ExamQuestion](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ExamId] [int] NOT NULL,
	[QuestionNo] [nvarchar](255) NULL,
	[Question] [nvarchar](max) NULL,
	[Type] [nvarchar](255) NULL,
	[Options] [nvarchar](max) NULL,
	[Answer] [nvarchar](max) NULL,
	[Weightage] [float] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[ExamSectionMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ExamSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ExamId] [int] NULL,
	[SectionId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[ExamStudentAnswer]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ExamStudentAnswer](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ExamId] [int] NOT NULL,
	[QuestionId] [int] NOT NULL,
	[StudentYearMappingId] [int] NULL,
	[Answer] [nvarchar](max) NULL,
	[IsCorrect] [bit] NULL,
	[AchievedMarks] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[ExamType]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ExamType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Faculty]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Faculty](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserProfileId] [int] NULL,
	[QualificationId] [int] NULL,
	[FirstName] [nvarchar](100) NOT NULL,
	[LastName] [nvarchar](100) NULL,
	[ExperienceInYear] [int] NULL,
	[ExperienceInMonth] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[FacultyClassMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FacultyClassMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FacultyId] [int] NULL,
	[ClassId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[FacultySubjectMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FacultySubjectMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FacultyId] [int] NULL,
	[SubjectId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Feedback]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Feedback](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](250) NOT NULL,
	[Type] [nvarchar](100) NOT NULL,
	[DataJSON] [nvarchar](max) NULL,
	[CanGiveMultiple] [bit] NOT NULL,
	[IsForAllUser] [bit] NOT NULL,
	[UserRoleIdsJSON] [nvarchar](max) NULL,
	[ClassIdsJSON] [nvarchar](max) NULL,
	[SectionIdsJSON] [nvarchar](max) NULL,
	[UserIdsJSON] [nvarchar](max) NULL,
	[LastDate] [date] NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Fees]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Fees](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ClassId] [int] NULL,
	[Title] [nvarchar](250) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[FeesFeesTypeMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesFeesTypeMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesId] [int] NOT NULL,
	[FeesTypeId] [int] NOT NULL,
	[Amount] [float] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[FeesPayment]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesPayment](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesId] [int] NOT NULL,
	[FeesTypeId] [int] NOT NULL,
	[PaymentMethod] [nvarchar](50) NULL,
	[PartNo] [int] NULL,
	[Status] [nvarchar](50) NOT NULL,
	[PaymentStatus] [nvarchar](50) NULL,
	[OrderId] [nvarchar](100) NULL,
	[PaymentId] [nvarchar](100) NULL,
	[PaymentSignature] [nvarchar](100) NULL,
	[Receipt] [nvarchar](100) NULL,
	[Amount] [int] NULL,
	[AmountPaid] [int] NULL,
	[DiscountId] [int] NULL,
	[StudentId] [int] NULL,
	[ClassId] [int] NULL,
	[SectionId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[FeesType]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](250) NULL,
	[IsFullPayment] [bit] NOT NULL,
	[IsRegPayment] [bit] NOT NULL,
	[IsPartPayment] [bit] NOT NULL,
	[TotalDays] [int] NULL,
	[Part] [int] NULL,
	[Note] [nvarchar](500) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[GradeRange]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[GradeRange](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](255) NOT NULL,
	[StartMark] [float] NULL,
	[EndMark] [float] NULL,
	[GradeSetId] [int] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[IsDeleted] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[GradeSet]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[GradeSet](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](255) NOT NULL,
	[BranchId] [int] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[IsDeleted] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Holiday]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Holiday](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
	[AcademicYear] [nvarchar](255) NULL,
	[StartDate] [datetime2](7) NULL,
	[EndDate] [datetime2](7) NULL,
	[IsDeleted] [bit] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
	[BranchId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Hostel]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Hostel](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[HostelName] [nvarchar](255) NOT NULL,
	[ContactNumber] [nvarchar](255) NOT NULL,
	[Email] [nvarchar](255) NOT NULL,
	[Address] [nvarchar](255) NULL,
	[NoOfRooms] [int] NOT NULL,
	[IdealFor] [nvarchar](255) NULL,
	[Amenities] [varchar](max) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[Latitude] [float] NULL,
	[Longitude] [float] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[HostelRoom]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[HostelRoom](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Rent] [float] NULL,
	[RoomNo] [nvarchar](255) NOT NULL,
	[Capacity] [int] NOT NULL,
	[IdealFor] [nvarchar](255) NULL,
	[IsACRoom] [bit] NOT NULL,
	[HostelId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[IcardHistory]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[IcardHistory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserRoleId] [int] NOT NULL,
	[UserIdsJSON] [nvarchar](max) NOT NULL,
	[ClassIdsJSON] [nvarchar](max) NULL,
	[SectionIdsJSON] [nvarchar](max) NULL,
	[Status] [nvarchar](100) NULL,
	[FileUrl] [nvarchar](max) NULL,
	[FileName] [nvarchar](250) NULL,
	[TemplateId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Institute]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Institute](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserProfileId] [int] NULL,
	[Name] [nvarchar](255) NOT NULL,
	[HasMultiBranch] [bit] NULL,
	[BranchCount] [int] NULL,
	[PlanId] [int] NULL,
	[PlanPriceId] [int] NULL,
	[PlanExpireOn] [date] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryBillingInvoice]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryBillingInvoice](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StoreId] [int] NOT NULL,
	[IssuedTo] [int] NULL,
	[Name] [nvarchar](250) NOT NULL,
	[Address] [nvarchar](max) NULL,
	[InvoiceNo] [nvarchar](100) NULL,
	[Date] [date] NULL,
	[AdditionalChargeJson] [nvarchar](max) NULL,
	[DiscountJson] [nvarchar](max) NULL,
	[SubTotal] [float] NULL,
	[Tax] [float] NULL,
	[Total] [float] NULL,
	[IsPaid] [bit] NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[IssuedToRoleId] [int] NULL,
 CONSTRAINT [PK_InventoryBillingInvoice] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryBillingItemMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryBillingItemMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BillingId] [int] NOT NULL,
	[ItemId] [int] NOT NULL,
	[Name] [varchar](250) NOT NULL,
	[Code] [varchar](100) NOT NULL,
	[Quantity] [int] NOT NULL,
	[UnitPrice] [float] NULL,
	[Total] [float] NULL,
 CONSTRAINT [PK_InventoryBillingItemMapping] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryGRN]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryGRN](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[GRNNumber] [nvarchar](250) NOT NULL,
	[POId] [int] NOT NULL,
	[InvoiceNo] [nvarchar](250) NOT NULL,
	[GRNDate] [date] NULL,
	[InvoiceDate] [date] NULL,
	[OtherCharges] [float] NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
 CONSTRAINT [PK_InventoryGRN] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryGRNItemMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryGRNItemMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[GRNId] [int] NOT NULL,
	[ItemId] [int] NOT NULL,
	[Quantity] [int] NOT NULL,
	[UnitPrice] [float] NULL,
	[Discount] [float] NULL,
	[Tax] [float] NULL,
	[ExpiryDate] [date] NULL,
 CONSTRAINT [PK_InventoryGRNItemMapping] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryItem]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryItem](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StoreId] [int] NOT NULL,
	[CategoryId] [int] NOT NULL,
	[Name] [varchar](250) NOT NULL,
	[Code] [varchar](100) NOT NULL,
	[Tag] [varchar](100) NULL,
	[Description] [varchar](100) NULL,
	[UnitPrice] [float] NOT NULL,
	[Tax] [float] NULL,
	[TotalQuantity] [int] NULL,
	[AvailableQuantity] [int] NULL,
	[BatchNo] [varchar](50) NULL,
	[IsSellable] [bit] NULL,
	[ExpiryDate] [datetime2](7) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
 CONSTRAINT [PK_InventoryItem] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryItemCategory]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryItemCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [varchar](100) NOT NULL,
	[Code] [varchar](100) NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
 CONSTRAINT [PK_InventoryItemCategory] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryItemRequest]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryItemRequest](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[RequestNo] [nvarchar](250) NULL,
	[StoreId] [int] NULL,
	[ExpectedDate] [date] NULL,
	[Description] [nvarchar](max) NULL,
	[Status] [nvarchar](100) NULL,
	[IsPOGenerated] [bit] NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
 CONSTRAINT [PK_InventoryItemRequest] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryPO]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryPO](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[RequestId] [int] NULL,
	[PONumber] [nvarchar](100) NOT NULL,
	[StoreId] [int] NULL,
	[SupplierTypeId] [int] NULL,
	[SupplierId] [int] NULL,
	[Date] [date] NULL,
	[Reference] [nvarchar](max) NULL,
	[IsGRNGenerated] [bit] NOT NULL,
	[Status] [nvarchar](100) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
 CONSTRAINT [PK_InventoryPO] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryPOItemMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryPOItemMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[POId] [int] NOT NULL,
	[ItemId] [int] NOT NULL,
	[UnitPrice] [float] NOT NULL,
	[Quantity] [bigint] NOT NULL,
	[Discount] [float] NULL,
	[Tax] [float] NULL,
	[Total] [float] NULL,
 CONSTRAINT [PK_InventoryPOItemMapping] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryRequestItemMapping]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryRequestItemMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[RequestId] [int] NOT NULL,
	[ItemId] [int] NOT NULL,
	[RequiredQuantity] [int] NOT NULL,
	[PendingQuantity] [int] NOT NULL,
	[AvailableQuantity] [int] NOT NULL,
	[IssuedQuantity] [int] NULL,
	[IssuedType] [nvarchar](250) NULL,
	[UnitPrice] [float] NULL,
	[BatchNo] [nvarchar](250) NULL,
 CONSTRAINT [PK_InventoryRequestItemMapping] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryStore]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryStore](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [varchar](100) NOT NULL,
	[Code] [varchar](100) NOT NULL,
	[StoreTypeId] [int] NOT NULL,
	[StoreCategoryId] [int] NOT NULL,
	[InvoicePrefix] [varchar](50) NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
 CONSTRAINT [PK_InventoryStore] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryStoreCategory]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryStoreCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [varchar](100) NOT NULL,
	[Code] [varchar](100) NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
 CONSTRAINT [PK_InventoryStoreCategory] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventoryStoreType]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventoryStoreType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [varchar](100) NOT NULL,
	[Code] [varchar](100) NOT NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
 CONSTRAINT [PK_InventoryStoreType] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventorySupplier]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventorySupplier](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[SupplierTypeId] [int] NOT NULL,
	[Name] [varchar](200) NOT NULL,
	[ContactNumber] [varchar](50) NOT NULL,
	[Address] [varchar](200) NULL,
	[TINNo] [varchar](50) NULL,
	[Regin] [varchar](200) NULL,
	[HelpDesk] [varchar](20) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
 CONSTRAINT [PK_InventorySupplier] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[InventorySupplierType]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[InventorySupplierType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [varchar](100) NOT NULL,
	[Code] [varchar](100) NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_InventorySupplierType] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Meeting]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Meeting](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[RequestJson] [nvarchar](max) NULL,
	[ResponseJson] [nvarchar](max) NULL,
	[ClassId] [int] NOT NULL,
	[SectionId] [int] NOT NULL,
	[SubjectId] [int] NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Notes]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Notes](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](255) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Tags] [nvarchar](255) NULL,
	[Status] [nvarchar](255) NULL,
	[ReminderDate] [date] NULL,
	[BranchId] [int] NULL,
	[UserId] [int] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[IsDeleted] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[NoticeBoard]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[NoticeBoard](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](255) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Type] [nvarchar](255) NULL,
	[ClassId] [int] NULL,
	[SectionId] [int] NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[IsDeleted] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[NotificationConfiguration]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[NotificationConfiguration](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[EventId] [int] NOT NULL,
	[IsSystem] [bit] NOT NULL,
	[IsEmail] [bit] NOT NULL,
	[IsWhatsApp] [bit] NOT NULL,
	[BranchId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Observation]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Observation](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
	[Date] [datetime2](7) NULL,
	[ObserverName] [nvarchar](255) NULL,
	[SubjectOfObservation] [nvarchar](255) NULL,
	[InstituteId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[Comments] [nvarchar](255) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[OpinionPoll]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[OpinionPoll](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Question] [nvarchar](max) NOT NULL,
	[OptionsJSON] [nvarchar](max) NULL,
	[IsForAllUser] [bit] NOT NULL,
	[UserRoleIdsJSON] [nvarchar](max) NULL,
	[ClassIdsJSON] [nvarchar](max) NULL,
	[SectionIdsJSON] [nvarchar](max) NULL,
	[UserIdsJSON] [nvarchar](max) NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Payslip]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Payslip](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserRoleId] [int] NULL,
	[UserId] [int] NOT NULL,
	[Title] [nvarchar](250) NOT NULL,
	[AdditionDeductionJSON] [nvarchar](max) NOT NULL,
	[StartDate] [date] NOT NULL,
	[EndDate] [date] NOT NULL,
	[TotalAddition] [decimal](18, 2) NOT NULL,
	[TotalDeduction] [decimal](18, 2) NOT NULL,
	[NetPay] [decimal](18, 2) NOT NULL,
	[PayslipDocJSON] [nvarchar](max) NULL,
	[IsGenerated] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[PermissionSet]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[PermissionSet](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[RoleId] [int] NOT NULL,
	[AccessJson] [nvarchar](max) NOT NULL,
	[BranchId] [int] NULL,
	[CrmBranchId] [int] NULL,
	[Name] [nvarchar](255) NOT NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Plan]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Plan](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](255) NOT NULL,
	[SubTitle] [nvarchar](500) NULL,
	[FeaturesJson] [nvarchar](max) NULL,
	[UserLimit] [int] NULL,
	[Price] [int] NULL,
	[Day] [int] NULL,
	[IsFreePlan] [bit] NOT NULL,
	[IsDefault] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[PlanPrice]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[PlanPrice](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[PlanId] [int] NOT NULL,
	[UserLimit] [int] NULL,
	[Price] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[PlanPurchaseHistory]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[PlanPurchaseHistory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[PlanId] [int] NOT NULL,
	[PlanPriceId] [int] NULL,
	[InstituteId] [int] NULL,
	[PurchasedOn] [date] NULL,
	[ExpireOn] [date] NULL,
	[Status] [nvarchar](100) NULL,
	[PaymentMethod] [nvarchar](100) NULL,
	[PaymentStatus] [nvarchar](100) NULL,
	[OrderId] [nvarchar](100) NULL,
	[PaymentId] [nvarchar](100) NULL,
	[PaymentSignature] [nvarchar](100) NULL,
	[Receipt] [nvarchar](100) NULL,
	[Amount] [int] NULL,
	[AmountPaid] [int] NULL,
	[Discount] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Principal]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Principal](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserProfileId] [int] NULL,
	[QualificationId] [int] NULL,
	[FirstName] [nvarchar](100) NULL,
	[LastName] [nvarchar](100) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Qualification]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Qualification](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](250) NULL,
	[IsDeleted] [bit] NULL,
	[BranchId] [int] NULL,
	[CrmBranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_Qualification] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[ReferenceData]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ReferenceData](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[EntityType] [nvarchar](255) NOT NULL,
	[EntityValue] [nvarchar](255) NOT NULL,
	[EntityPreference] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[RoomAllocation]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[RoomAllocation](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[RoomId] [int] NOT NULL,
	[StudentId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Section]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Section](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NOT NULL,
	[IsDefault] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Setting]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Setting](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[EntityName] [nvarchar](500) NOT NULL,
	[EntityValue] [nvarchar](max) NOT NULL,
	[BranchId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Student]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Student](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserProfileId] [int] NULL,
	[FirstName] [nvarchar](100) NOT NULL,
	[LastName] [nvarchar](100) NULL,
	[RollNo] [nvarchar](250) NULL,
	[EnrolmentNo] [nvarchar](250) NULL,
	[BeaconId] [nvarchar](250) NULL,
	[FatherName] [nvarchar](250) NULL,
	[FatherOccupation] [nvarchar](250) NULL,
	[MotherName] [nvarchar](250) NULL,
	[MotherOccupation] [nvarchar](250) NULL,
	[ParentEmail] [nvarchar](100) NULL,
	[ParentMobile] [nvarchar](100) NULL,
	[PreviousSchool] [nvarchar](500) NULL,
	[CastCategory] [nvarchar](250) NULL,
    [BoardId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[StudentAcademicYearMapping]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[StudentAcademicYearMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentId] [int] NULL,
	[AcademicYearId] [int] NULL,
	[ClassId] [int] NULL,
	[LocationId] [int] NULL,
 CONSTRAINT [PK_StudentAcademicYearMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


/****** Object:  Table [dbo].[StudentAcademicYearSectionMapping]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[StudentAcademicYearSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[SectionId] [int] NULL,
 CONSTRAINT [PK_StudentAcademicYearSectionMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


/****** Object:  Table [dbo].[StudentAcademicYearSubjectMapping]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[StudentAcademicYearSubjectMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[SubjectId] [int] NULL,
 CONSTRAINT [PK_StudentAcademicYearSubjectMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[StudyMaterial]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[StudyMaterial](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[DocumentJson] [nvarchar](max) NULL,
	[ClassId] [int] NULL,
	[SectionIds] [nvarchar](max) NULL,
	[SubjectIds] [nvarchar](max) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[Subject]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Subject](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NOT NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Syllabus]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Syllabus](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ClassId] [int] NULL,
	[SubjectId] [int] NULL,
	[ChapterNumber] [nvarchar](50) NULL,
	[ChapterName] [nvarchar](255) NULL,
	[ChapterWeightage] [nvarchar](255) NULL,
	[TotalHours] [int] NULL,
	[Status] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[SyllabusTopicMapping]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[SyllabusTopicMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[SyllabusId] [int] NOT NULL,
	[Topic] [nvarchar](500) NULL,
	[Status] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Task]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Task](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[TaskTypeId] [int] NULL,
	[AssigneeUserId] [int] NULL,
	[TaskUniqueId] [nvarchar](50) NULL,
	[Title] [nvarchar](500) NULL,
	[Description] [nvarchar](max) NULL,
	[AttachmentJson] [nvarchar](max) NULL,
	[Remarks] [nvarchar](500) NULL,
	[StartDate] [date] NULL,
	[EndDate] [date] NULL,
	[StartTime] [nvarchar](50) NULL,
	[EndTime] [nvarchar](50) NULL,
	[Priority] [int] NULL,
	[WorkFlowStatusId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[TaskType]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[TaskType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[Timetable]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Timetable](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[WeekDay] [int] NOT NULL,
	[TimingSlotId] [int] NOT NULL,
	[ClassRoomId] [int] NULL,
	[ClassSectionMappingId] [int] NULL,
	[SubjectId] [int] NULL,
	[FacultyId] [int] NULL,
	[ZoomReqJson] [nvarchar](max) NULL,
	[ZoomResJson] [nvarchar](max) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[TimingSet]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[TimingSet](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](250) NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[ClassRoomTimingSetAllocation]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ClassRoomTimingSetAllocation](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ClassRoomId] [int] NULL,
	[TimingSetId] [int] NULL,
	[WeekDay] [int] NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


/****** Object:  Table [dbo].[TimingSetAllocation]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[TimingSetAllocation](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[TimingSetId] [int] NOT NULL,
	[ClassSectionMappingId] [int] NULL,
	[WeekDay] [int] NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[TimingSlot]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[TimingSlot](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[TimingSetId] [int] NOT NULL,
	[Name] [nvarchar](255) NOT NULL,
	[StartTime] [nvarchar](50) NOT NULL,
	[EndTime] [nvarchar](50) NOT NULL,
	[StartTimeInDecimal] [float] NOT NULL,
	[EndTimeInDecimal] [float] NOT NULL,
	[IsBreak] [bit] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[User]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[User](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserProfileId] [int] NULL,
	[UserRoleId] [int] NULL,
	[PermissionSetId] [int] NULL,
	[FirstName] [nvarchar](100) NULL,
	[LastName] [nvarchar](100) NULL,
	[Username] [nvarchar](255) NOT NULL,
	[Password] [nvarchar](255) NOT NULL,
	[VerificationCode] [nvarchar](255) NULL,
	[IsAgreeToTerms] [bit] NULL,
	[Status] [nvarchar](1) NULL,
	[ModuleTourJson] [nvarchar](max) NULL,
	[BranchId] [int] NULL,
	[CrmBranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[UserDocument]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[UserDocument](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NOT NULL,
	[UserRoleId] [int] NOT NULL,
	[UserDocumentTypeId] [int] NOT NULL,
	[DocumentJson] [nvarchar](max) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[UserDocumentType]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[UserDocumentType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NOT NULL,
	[UserRoleId] [int] NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[UserFeedback]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[UserFeedback](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NOT NULL,
	[FeedbackId] [int] NOT NULL,
	[FeedbackGiven] [nvarchar](max) NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[UserOpinion]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[UserOpinion](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NOT NULL,
	[OpinionPollId] [int] NOT NULL,
	[Opinion] [nvarchar](max) NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[UserProfile]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[UserProfile](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserRoleId] [int] NULL,
	[FirstName] [nvarchar](100) NOT NULL,
	[LastName] [nvarchar](100) NULL,
	[MiddleName] [nvarchar](255) NULL,
	[NamePrefix] [nvarchar](255) NULL,
	[Gender] [int] NULL,
	[Email] [nvarchar](255) NULL,
	[ContactNumber] [nvarchar](255) NULL,
	[AdharcardNumber] [nvarchar](255) NULL,
	[AddressLine1] [nvarchar](max) NULL,
	[AddressLine2] [nvarchar](max) NULL,
	[City] [nvarchar](255) NULL,
	[State] [nvarchar](255) NULL,
	[Country] [nvarchar](255) NULL,
	[PinCode] [nvarchar](255) NULL,
	[BloodGroup] [nvarchar](255) NULL,
	[BirthMark] [nvarchar](255) NULL,
	[JoiningDate] [date] NULL,
	[BirthDate] [date] NULL,
	[UserProfileImage] [nvarchar](max) NULL,
	[About] [nvarchar](max) NULL,
	[Achievements] [nvarchar](max) NULL,
	[BaseSalary] [decimal](18, 2) NULL,
	[BranchId] [int] NULL,
	[CrmBranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[VisitorLogs]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[VisitorLogs](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NOT NULL,
	[Date] [date] NOT NULL,
	[TimeIn] [nvarchar](255) NOT NULL,
	[TimeOut] [nvarchar](255) NOT NULL,
	[Remarks] [nvarchar](max) NULL,
	[ContactNumber] [nvarchar](50) NULL,
	[IsDeleted] [bit] NOT NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

/****** Object:  Table [dbo].[WorkFlowEntity]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[WorkFlowEntity](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](250) NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[WorkFlowEntityStatusMapping]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[WorkFlowEntityStatusMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[EntityId] [int] NOT NULL,
	[StatusId] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

/****** Object:  Table [dbo].[WorkFlowStatus]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[WorkFlowStatus](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](250) NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


SET IDENTITY_INSERT [dbo].[EmailTemplate] ON 

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (1, N'admission-decline', N'Admission', N'
<html>

<head>
    <meta http-equiv="content-type" content="text/html; charset=utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
    <meta name="format-detection" content="telephone=no" />

    <!-- Responsive Mobile-First Email Template by Konstantin Savchenko, 2015.
	https://github.com/konsav/email-templates/  -->

    <style>
        /* Reset styles */
        body {
            margin: 0;
            padding: 0;
            min-width: 100%;
            width: 100% !important;
            height: 100% !important;
        }

        body,
        table,
        td,
        div,
        p,
        a {
            -webkit-font-smoothing: antialiased;
            text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
            line-height: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
            border-collapse: collapse !important;
            border-spacing: 0;
        }

        img {
            border: 0;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }

        #outlook a {
            padding: 0;
        }

        .ReadMsgBody {
            width: 100%;
        }

        .ExternalClass {
            width: 100%;
        }

        .ExternalClass,
        .ExternalClass p,
        .ExternalClass span,
        .ExternalClass font,
        .ExternalClass td,
        .ExternalClass div {
            line-height: 100%;
        }

        /* Rounded corners for advanced mail clients only */
        @media all and (min-width: 560px) {
            .container {
                border-radius: 8px;
                -webkit-border-radius: 8px;
                -moz-border-radius: 8px;
                -khtml-border-radius: 8px;
            }
        }

        /* Set color for auto links (addresses, dates, etc.) */
        a,
        a:hover {
            color: #127DB3;
        }

        .footer a,
        .footer a:hover {
            color: #999999;
        }
    </style>

    <!-- MESSAGE SUBJECT -->
    <title>Admission Decline</title>

</head>

<!-- BODY -->
<!-- Set message background color (twice) and text color (twice) -->

<body topmargin="0" rightmargin="0" bottommargin="0" leftmargin="0" marginwidth="0" marginheight="0" width="100%" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%; height: 100%; -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%;
	background-color: #F0F0F0;
	color: #000000;" bgcolor="#F0F0F0" text="#000000">

    <!-- SECTION / BACKGROUND -->
    <!-- Set message background color one again -->
    <table width="100%" align="center" border="0" cellpadding="0" cellspacing="0"
        style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%;" class="background">
        <tr>
            <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;"
                bgcolor="#F0F0F0">

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 20px;
			padding-bottom: 20px;">

                            <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2. URL format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content=logo&utm_campaign={{Campaign-Name}} -->
                            <a href="" name="" style="text-decoration:none" rel="noreferrer" target="_blank"
                                data-saferedirecturl=""><img alt="BNSpur" border="0" height="90"
                                    src="https://res.cloudinary.com/dfrivdini/image/upload/v1724232339/eduwity-logo-black_ja4uoj.svg"
                                    style="display:block;font-family:Arial,sans-serif;font-size:20px;line-height:30px;color:#17a2b8;font-weight:bold"
                                    title="Eduwity" width="250"></a>
                        </td>
                    </tr>
                    <!-- End of WRAPPER -->
                </table>
                <!-- WRAPPER / CONTEINER -->
                <!-- Set conteiner background color -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" bgcolor="#FFFFFF" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="container">

                    <!-- HEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 24px; font-weight: bold; line-height: 130%;
			padding-top: 25px;
			color: #000000;
			font-family: sans-serif;" class="header">
                            Admission Decline
                        </td>
                    </tr>

                    <!-- SUBHEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-bottom: 3px; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 18px; font-weight: 300; line-height: 150%;
			padding-top: 5px;
			color: #000000;
			font-family: sans-serif;" class="subheader">
                            Your admission has been declined by {{InstituteName}}
                        </td>
                    </tr>
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade=""
                                style="margin: 0; padding: 0;">
                        </td>
                    </tr>
                    <tr>

                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 25px; 
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Dear {{UserName}} <br>
                            &nbsp; The Admission Committee has reached a decision and we regret to inform you that we
                            are not able to offer your admission at this time.
                        </td>
                    </tr>

                    <!-- BUTTON -->
                    <!-- Set button background color at TD, link/text color at A and TD, font family ("sans-serif" or "Georgia, serif") at TD. For verification codes add "letter-spacing: 5px;". Link format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content={{Button-Name}}&utm_campaign={{Campaign-Name}} -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;
			padding-bottom: 5px;" class="button"><a href="https://matsit.bnspur.com/external/admission-form" target="_blank"
                                style="text-decoration: none;">
                                <table border="0" cellpadding="0" cellspacing="0" align="center"
                                    style="max-width: 240px; min-width: 120px; border-collapse: collapse; border-spacing: 0; padding: 0;">
                                    <tr>

                                    </tr>
                                </table>
                            </a>
                        </td>
                    </tr>

                    <!-- LINE -->
                    <!-- Set line color -->

                    <!-- LIST -->


                    <!-- LINE -->
                    <!-- Set line color -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade
                                style="margin: 0; padding: 0;" />
                        </td>
                    </tr>

                    <!-- PARAGRAPH -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 20px;
			padding-bottom: 25px;
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Have a&nbsp;question? <a href="mailto:info@eduwity.com" target="_blank"
                                style="color: #127DB3; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 160%;">info@eduwity.com</a>
                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <!-- SOCIAL NETWORKS -->
                    <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2 -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="social-icons">
                            <table width="256" border="0" cellpadding="0" cellspacing="0" align="center"
                                style="border-collapse: collapse; border-spacing: 0; padding: 0;">
                                <tr>

                                    <!-- ICON 1 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.facebook.com/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="F" title="Facebook" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/facebook.png"></a>
                                    </td>

                                    <!-- ICON 2 -->
                                    <!-- <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://twitter.com/EduwityS"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="T" title="Twitter" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/twitter.png"></a>
                                    </td> -->

                                    <!-- ICON 3 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.linkedin.com/company/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="G" title="Google Plus" width="44" height="44"
                                                src="https://res.cloudinary.com/dhvau577p/image/upload/v1630925082/linkedin-112_yce80z.png"></a>
                                    </td>

                                    <!-- ICON 4 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.instagram.com/eduwity/"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="I" title="Instagram" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/instagram.png"></a>
                                    </td>

                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 13px; font-weight: 400; line-height: 150%;
			padding-top: 20px;
			padding-bottom: 20px;
			color: #999999;
			font-family: sans-serif;" class="footer">

                            This is an system generated e-mail. Please do not reply.
                            <!-- ANALYTICS -->
                            <!-- https://www.google-analytics.com/collect?v=1&tid={{UA-Tracking-ID}}&cid={{Client-ID}}&t=event&ec=email&ea=open&cs={{Campaign-Source}}&cm=email&cn={{Campaign-Name}} -->
                            <img width="1" height="1" border="0" vspace="0" hspace="0"
                                style="margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: block;"
                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/tracker.png" />

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- End of SECTION / BACKGROUND -->
            </td>
        </tr>
    </table>

</body>

</html>', NULL, NULL, NULL, NULL, NULL, N'Admission Declined')

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (2, N'admission-grant', N'Admission', N' 
<html>

<head>
    <meta http-equiv="content-type" content="text/html; charset=utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
    <meta name="format-detection" content="telephone=no" />

    <!-- Responsive Mobile-First Email Template by Konstantin Savchenko, 2015.
	https://github.com/konsav/email-templates/  -->

    <style>
        /* Reset styles */
        body {
            margin: 0;
            padding: 0;
            min-width: 100%;
            width: 100% !important;
            height: 100% !important;
        }

        body,
        table,
        td,
        div,
        p,
        a {
            -webkit-font-smoothing: antialiased;
            text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
            line-height: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
            border-collapse: collapse !important;
            border-spacing: 0;
        }

        img {
            border: 0;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }

        #outlook a {
            padding: 0;
        }

        .ReadMsgBody {
            width: 100%;
        }

        .ExternalClass {
            width: 100%;
        }

        .ExternalClass,
        .ExternalClass p,
        .ExternalClass span,
        .ExternalClass font,
        .ExternalClass td,
        .ExternalClass div {
            line-height: 100%;
        }

        /* Rounded corners for advanced mail clients only */
        @media all and (min-width: 560px) {
            .container {
                border-radius: 8px;
                -webkit-border-radius: 8px;
                -moz-border-radius: 8px;
                -khtml-border-radius: 8px;
            }
        }

        /* Set color for auto links (addresses, dates, etc.) */
        a,
        a:hover {
            color: #127DB3;
        }

        .footer a,
        .footer a:hover {
            color: #999999;
        }
    </style>

    <!-- MESSAGE SUBJECT -->
    <title>Admission Grant</title>

</head>

<!-- BODY -->
<!-- Set message background color (twice) and text color (twice) -->

<body topmargin="0" rightmargin="0" bottommargin="0" leftmargin="0" marginwidth="0" marginheight="0" width="100%" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%; height: 100%; -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%;
	background-color: #F0F0F0;
	color: #000000;" bgcolor="#F0F0F0" text="#000000">

    <!-- SECTION / BACKGROUND -->
    <!-- Set message background color one again -->
    <table width="100%" align="center" border="0" cellpadding="0" cellspacing="0"
        style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%;" class="background">
        <tr>
            <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;"
                bgcolor="#F0F0F0">

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 20px;
			padding-bottom: 20px;">

                            <!-- LOGO -->
                            <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2. URL format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content=logo&utm_campaign={{Campaign-Name}} -->
                            <a href="" name="" style="text-decoration:none" rel="noreferrer" target="_blank"
                                data-saferedirecturl=""><img alt="Eduwity" border="0" height="90"
                                    src="https://res.cloudinary.com/dfrivdini/image/upload/v1724232339/eduwity-logo-black_ja4uoj.svg"
                                    style="display:block;font-family:Arial,sans-serif;font-size:20px;line-height:30px;color:#17a2b8;font-weight:bold"
                                    title="Eduwity Solutions" width="250"></a>

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- WRAPPER / CONTEINER -->
                <!-- Set conteiner background color -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" bgcolor="#FFFFFF" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="container">

                    <!-- HEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 24px; font-weight: bold; line-height: 130%;
			padding-top: 25px;
			color: #000000;
			font-family: sans-serif;" class="header">
                            Admission Confirmation
                        </td>
                    </tr>

                    <!-- SUBHEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-bottom: 3px; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 18px; font-weight: 300; line-height: 150%;
			padding-top: 5px;
			color: #000000;
			font-family: sans-serif;" class="subheader">
                            Your admission has been granted by {{InstituteName}}
                        </td>
                    </tr>
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade=""
                                style="margin: 0; padding: 0;">
                        </td>
                    </tr>
                    <tr>

                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 25px; 
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Dear {{UserName}} <br>
                            &nbsp; Congratulations and welcome to our institute. Your account on Eduwity is now active.

                            To access this go ahead with this link using the login details provided.<br>

                           <h4> Password: {{Password}} </h4> 
                            Don’t forget to save this link in your bookmarks for future access.
                        </td>
                    </tr>

                    <!-- BUTTON -->
                    <!-- Set button background color at TD, link/text color at A and TD, font family ("sans-serif" or "Georgia, serif") at TD. For verification codes add "letter-spacing: 5px;". Link format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content={{Button-Name}}&utm_campaign={{Campaign-Name}} -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;
			padding-bottom: 5px;" class="button"><a href="https://matsit.bnspur.com/external/admission-form" target="_blank"
                                style="text-decoration: none;">
                                <table border="0" cellpadding="0" cellspacing="0" align="center"
                                    style="max-width: 240px; min-width: 120px; border-collapse: collapse; border-spacing: 0; padding: 0;">
                                    <tr>
                                        <td align="center" valign="middle"
                                            style="padding: 12px 24px; margin: 0; text-decoration: none; border-collapse: collapse; border-spacing: 0; border-radius: 4px; -webkit-border-radius: 4px; -moz-border-radius: 4px; -khtml-border-radius: 4px;"
                                            bgcolor="#1e1e2d"><a target="_blank" style="text-decoration: none;
					color: #FFFFFF; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 120%;"
                                                href="https://matsit.bnspur.com">
                                                Login
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                            </a>
                        </td>
                    </tr>

                    <!-- LINE -->
                    <!-- Set line color -->
                    <!-- Set line color -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade
                                style="margin: 0; padding: 0;" />
                        </td>
                    </tr>

                    <!-- PARAGRAPH -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 20px;
			padding-bottom: 25px;
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Have a&nbsp;question? <a href="mailto:info@eduwity.com" target="_blank"
                                style="color: #127DB3; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 160%;">info@eduwity.com</a>
                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

              
                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <!-- SOCIAL NETWORKS -->
                    <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2 -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="social-icons">
                            <table width="256" border="0" cellpadding="0" cellspacing="0" align="center"
                                style="border-collapse: collapse; border-spacing: 0; padding: 0;">
                                <tr>

                                    <!-- ICON 1 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.facebook.com/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="F" title="Facebook" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/facebook.png"></a>
                                    </td>

                                    <!-- ICON 2 -->
                                    <!-- <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://twitter.com/EduwityS"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="T" title="Twitter" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/twitter.png"></a>
                                    </td> -->

                                    <!-- ICON 3 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.linkedin.com/company/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="G" title="Google Plus" width="44" height="44"
                                                src="https://res.cloudinary.com/dhvau577p/image/upload/v1630925082/linkedin-112_yce80z.png"></a>
                                    </td>

                                    <!-- ICON 4 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.instagram.com/eduwity/"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="I" title="Instagram" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/instagram.png"></a>
                                    </td>

                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 13px; font-weight: 400; line-height: 150%;
			padding-top: 20px;
			padding-bottom: 20px;
			color: #999999;
			font-family: sans-serif;" class="footer">

                            This is an system generated e-mail. Please do not reply.
                            <!-- ANALYTICS -->
                            <!-- https://www.google-analytics.com/collect?v=1&tid={{UA-Tracking-ID}}&cid={{Client-ID}}&t=event&ec=email&ea=open&cs={{Campaign-Source}}&cm=email&cn={{Campaign-Name}} -->
                            <img width="1" height="1" border="0" vspace="0" hspace="0"
                                style="margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: block;"
                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/tracker.png" />

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- End of SECTION / BACKGROUND -->
            </td>
        </tr>
    </table>

</body>

</html>', NULL, NULL, NULL, NULL, NULL, N'Admission Granted')

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (3, N'demo-lecture-invitation', N'Meeting', N' 
<html>

<head>
    <meta http-equiv="content-type" content="text/html; charset=utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
    <meta name="format-detection" content="telephone=no" />

    <!-- Responsive Mobile-First Email Template by Konstantin Savchenko, 2015.
	https://github.com/konsav/email-templates/  -->

    <style>
        /* Reset styles */
        body {
            margin: 0;
            padding: 0;
            min-width: 100%;
            width: 100% !important;
            height: 100% !important;
        }

        body,
        table,
        td,
        div,
        p,
        a {
            -webkit-font-smoothing: antialiased;
            text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
            line-height: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
            border-collapse: collapse !important;
            border-spacing: 0;
        }

        img {
            border: 0;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }

        #outlook a {
            padding: 0;
        }

        .ReadMsgBody {
            width: 100%;
        }

        .ExternalClass {
            width: 100%;
        }

        .ExternalClass,
        .ExternalClass p,
        .ExternalClass span,
        .ExternalClass font,
        .ExternalClass td,
        .ExternalClass div {
            line-height: 100%;
        }

        /* Rounded corners for advanced mail clients only */
        @media all and (min-width: 560px) {
            .container {
                border-radius: 8px;
                -webkit-border-radius: 8px;
                -moz-border-radius: 8px;
                -khtml-border-radius: 8px;
            }
        }

        /* Set color for auto links (addresses, dates, etc.) */
        a,
        a:hover {
            color: #127DB3;
        }

        .footer a,
        .footer a:hover {
            color: #999999;
        }
    </style>

    <!-- MESSAGE SUBJECT -->
    <!-- <title>Admission Grant</title> -->

</head>

<!-- BODY -->
<!-- Set message background color (twice) and text color (twice) -->

<body topmargin="0" rightmargin="0" bottommargin="0" leftmargin="0" marginwidth="0" marginheight="0" width="100%" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%; height: 100%; -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%;
	background-color: #F0F0F0;
	color: #000000;" bgcolor="#F0F0F0" text="#000000">

    <!-- SECTION / BACKGROUND -->
    <!-- Set message background color one again -->
    <table width="100%" align="center" border="0" cellpadding="0" cellspacing="0"
        style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%;" class="background">
        <tr>
            <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;"
                bgcolor="#F0F0F0">

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 20px;
			padding-bottom: 20px;">

                            <!-- LOGO -->
                            <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2. URL format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content=logo&utm_campaign={{Campaign-Name}} -->
                            <a href="" name="" style="text-decoration:none" rel="noreferrer" target="_blank"
                                data-saferedirecturl=""><img alt="Eduwity" border="0" height="90"
                                    src="https://res.cloudinary.com/dfrivdini/image/upload/v1724232339/eduwity-logo-black_ja4uoj.svg"
                                    style="display:block;font-family:Arial,sans-serif;font-size:20px;line-height:30px;color:#17a2b8;font-weight:bold"
                                    title="Eduwity Solutions" width="250"></a>

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- WRAPPER / CONTEINER -->
                <!-- Set conteiner background color -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" bgcolor="#FFFFFF" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="container">

                    <!-- HEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 24px; font-weight: bold; line-height: 130%;
			padding-top: 25px;
			color: #000000;
			font-family: sans-serif;" class="header">
                            Meeting invitation 
                        </td>
                    </tr>

                    <!-- SUBHEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-bottom: 3px; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 18px; font-weight: 300; line-height: 150%;
			padding-top: 5px;
			color: #000000;
			font-family: sans-serif;" class="subheader">
                            Your meeting invitation permission has been granted by {{InstituteName}}
                        </td>
                    </tr>
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade=""
                                style="margin: 0; padding: 0;">
                        </td>
                    </tr>
                    <tr>

                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 25px; 
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Dear {{UserName}} <br>
                            &nbsp;Please Join meeting on {{MeetingTopic}} hosted by {{MeetingHostName}} using following credentials on zoom
 
                            <h4>MeetingNumber: {{MeetingNumber}}</h4>
                             
                            <h4>MeetingPassword: {{MeetingPassword}}</h4>
                            To access this go ahead with this link using the login details provided.
                        </td>
                    </tr>

                    <!-- BUTTON -->
                    <!-- Set button background color at TD, link/text color at A and TD, font family ("sans-serif" or "Georgia, serif") at TD. For verification codes add "letter-spacing: 5px;". Link format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content={{Button-Name}}&utm_campaign={{Campaign-Name}} -->

                    <tr>
                        <td align="center" valign="top"
                            style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;     padding-top: 25px;     padding-bottom: 5px;"
                            class="button"><a href="https://matsit.bnspur.com/external/admission-form" target="_blank"
                                style="text-decoration: none;">
                                <table border="0" cellpadding="0" cellspacing="0" align="center"
                                    style="max-width: 240px; min-width: 120px; border-collapse: collapse; border-spacing: 0; padding: 0;">
                                    <tr>
                                        <td align="center" valign="middle"
                                            style="padding: 12px 24px; margin: 0; text-decoration: none; border-collapse: collapse; border-spacing: 0; border-radius: 4px; -webkit-border-radius: 4px; -moz-border-radius: 4px; -khtml-border-radius: 4px;"
                                            bgcolor="#1e1e2d"><a target="_blank"
                                                style="text-decoration: none;       color: #FFFFFF; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 120%;"
                                                href="https://matsit.bnspur.com"> Login </a> </td>
                                    </tr>
                                </table>
                            </a> </td>
                    </tr>
                    <!-- LINE -->
                    <!-- Set line color -->
                    <!-- Set line color -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade
                                style="margin: 0; padding: 0;" />
                        </td>
                    </tr>

                    <!-- PARAGRAPH -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 20px;
			padding-bottom: 25px;
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Have a&nbsp;question? <a href="mailto:info@eduwity.com" target="_blank"
                                style="color: #127DB3; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 160%;">info@eduwity.com</a>
                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

               
                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <!-- SOCIAL NETWORKS -->
                    <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2 -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="social-icons">
                            <table width="256" border="0" cellpadding="0" cellspacing="0" align="center"
                                style="border-collapse: collapse; border-spacing: 0; padding: 0;">
                                <tr>

                                    <!-- ICON 1 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.facebook.com/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="F" title="Facebook" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/facebook.png"></a>
                                    </td>

                                    <!-- ICON 2 -->
                                    <!-- <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://twitter.com/EduwityS"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="T" title="Twitter" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/twitter.png"></a>
                                    </td> -->

                                    <!-- ICON 3 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.linkedin.com/company/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="G" title="Google Plus" width="44" height="44"
                                                src="https://res.cloudinary.com/dhvau577p/image/upload/v1630925082/linkedin-112_yce80z.png"></a>
                                    </td>

                                    <!-- ICON 4 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.instagram.com/eduwity/"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="I" title="Instagram" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/instagram.png"></a>
                                    </td>

                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 13px; font-weight: 400; line-height: 150%;
			padding-top: 20px;
			padding-bottom: 20px;
			color: #999999;
			font-family: sans-serif;" class="footer">

                            This is an system generated e-mail. Please do not reply.
                            <!-- ANALYTICS -->
                            <!-- https://www.google-analytics.com/collect?v=1&tid={{UA-Tracking-ID}}&cid={{Client-ID}}&t=event&ec=email&ea=open&cs={{Campaign-Source}}&cm=email&cn={{Campaign-Name}} -->
                            <img width="1" height="1" border="0" vspace="0" hspace="0"
                                style="margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: block;"
                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/tracker.png" />

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- End of SECTION / BACKGROUND -->
            </td>
        </tr>
    </table>

</body>

</html>', NULL, NULL, NULL, NULL, NULL, N'Demo lecture invitation')

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (4, N'signup-password', N'Login', N'
<html>

<head>
    <meta http-equiv="content-type" content="text/html; charset=utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
    <meta name="format-detection" content="telephone=no" />

    <!-- Responsive Mobile-First Email Template by Konstantin Savchenko, 2015.
	https://github.com/konsav/email-templates/  -->

    <style>
        /* Reset styles */
        body {
            margin: 0;
            padding: 0;
            min-width: 100%;
            width: 100% !important;
            height: 100% !important;
        }

        body,
        table,
        td,
        div,
        p,
        a {
            -webkit-font-smoothing: antialiased;
            text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
            line-height: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
            border-collapse: collapse !important;
            border-spacing: 0;
        }

        img {
            border: 0;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }

        #outlook a {
            padding: 0;
        }

        .ReadMsgBody {
            width: 100%;
        }

        .ExternalClass {
            width: 100%;
        }

        .ExternalClass,
        .ExternalClass p,
        .ExternalClass span,
        .ExternalClass font,
        .ExternalClass td,
        .ExternalClass div {
            line-height: 100%;
        }

        /* Rounded corners for advanced mail clients only */
        @media all and (min-width: 560px) {
            .container {
                border-radius: 8px;
                -webkit-border-radius: 8px;
                -moz-border-radius: 8px;
                -khtml-border-radius: 8px;
            }
        }

        /* Set color for auto links (addresses, dates, etc.) */
        a,
        a:hover {
            color: #127DB3;
        }

        .footer a,
        .footer a:hover {
            color: #999999;
        }
    </style>

    <!-- MESSAGE SUBJECT -->
    <title>Admission Grant</title>

</head>

<!-- BODY -->
<!-- Set message background color (twice) and text color (twice) -->

<body topmargin="0" rightmargin="0" bottommargin="0" leftmargin="0" marginwidth="0" marginheight="0" width="100%" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%; height: 100%; -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%;
	background-color: #F0F0F0;
	color: #000000;" bgcolor="#F0F0F0" text="#000000">

    <!-- SECTION / BACKGROUND -->
    <!-- Set message background color one again -->
    <table width="100%" align="center" border="0" cellpadding="0" cellspacing="0"
        style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%;" class="background">
        <tr>
            <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;"
                bgcolor="#F0F0F0">

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 20px;
			padding-bottom: 20px;">

                            <!-- LOGO -->
                            <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2. URL format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content=logo&utm_campaign={{Campaign-Name}} -->
                            <a href="" name="" style="text-decoration:none" rel="noreferrer" target="_blank"
                                data-saferedirecturl=""><img alt="Eduwity" border="0" height="90"
                                    src="https://res.cloudinary.com/dfrivdini/image/upload/v1724232339/eduwity-logo-black_ja4uoj.svg"
                                    style="display:block;font-family:Arial,sans-serif;font-size:20px;line-height:30px;color:#17a2b8;font-weight:bold"
                                    title="Eduwity Solutions" width="250"></a>

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- WRAPPER / CONTEINER -->
                <!-- Set conteiner background color -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" bgcolor="#FFFFFF" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="container">

                    <!-- HEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 24px; font-weight: bold; line-height: 130%;
			padding-top: 25px;
			color: #000000;
			font-family: sans-serif;" class="header">
                            Login Confirmation
                        </td>
                    </tr>

                    <!-- SUBHEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-bottom: 3px; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 18px; font-weight: 300; line-height: 150%;
			padding-top: 5px;
			color: #000000;
			font-family: sans-serif;" class="subheader">
                            Your login permission has been granted by {{InstituteName}}
                        </td>
                    </tr>
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade=""
                                style="margin: 0; padding: 0;">
                        </td>
                    </tr>
                    <tr>

                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 25px; 
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Dear {{UserName}} <br>
                            &nbsp; Congratulations and welcome to our institute.
                            <br>Your account on Eduwity is now active.<br>
                            <h4> Password: {{Password}} </h4>
                            To access this go ahead with this link using the login details provided.
                        </td>
                    </tr>

                    <!-- BUTTON -->
                    <!-- Set button background color at TD, link/text color at A and TD, font family ("sans-serif" or "Georgia, serif") at TD. For verification codes add "letter-spacing: 5px;". Link format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content={{Button-Name}}&utm_campaign={{Campaign-Name}} -->

                    <tr>
                        <td align="center" valign="top"
                            style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;     padding-top: 25px;     padding-bottom: 5px;"
                            class="button"><a href="{{FrontendLink}}" target="_blank"
                                style="text-decoration: none;">
                                <table border="0" cellpadding="0" cellspacing="0" align="center"
                                    style="max-width: 240px; min-width: 120px; border-collapse: collapse; border-spacing: 0; padding: 0;">
                                    <tr>
                                        <td align="center" valign="middle"
                                            style="padding: 12px 24px; margin: 0; text-decoration: none; border-collapse: collapse; border-spacing: 0; border-radius: 4px; -webkit-border-radius: 4px; -moz-border-radius: 4px; -khtml-border-radius: 4px;"
                                            bgcolor="#1e1e2d"><a target="_blank"
                                                style="text-decoration: none;       color: #FFFFFF; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 120%;"
                                                href="{{FrontendLink}}"> Login </a> </td>
                                    </tr>
                                </table>
                            </a> </td>
                    </tr>
                    <!-- LINE -->
                    <!-- Set line color -->
                    <!-- Set line color -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade
                                style="margin: 0; padding: 0;" />
                        </td>
                    </tr>

                    <!-- PARAGRAPH -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 20px;
			padding-bottom: 25px;
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Have a&nbsp;question? <a href="mailto:info@eduwity.com" target="_blank"
                                style="color: #127DB3; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 160%;">info@eduwity.com</a>
                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

             
                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <!-- SOCIAL NETWORKS -->
                    <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2 -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="social-icons">
                            <table width="256" border="0" cellpadding="0" cellspacing="0" align="center"
                                style="border-collapse: collapse; border-spacing: 0; padding: 0;">
                                <tr>

                                    <!-- ICON 1 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.facebook.com/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="F" title="Facebook" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/facebook.png"></a>
                                    </td>

                                    <!-- ICON 2 -->
                                    <!-- <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://twitter.com/EduwityS"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="T" title="Twitter" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/twitter.png"></a>
                                    </td> -->

                                    <!-- ICON 3 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.linkedin.com/company/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="G" title="Google Plus" width="44" height="44"
                                                src="https://res.cloudinary.com/dhvau577p/image/upload/v1630925082/linkedin-112_yce80z.png"></a>
                                    </td>

                                    <!-- ICON 4 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.instagram.com/eduwity/"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="I" title="Instagram" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/instagram.png"></a>
                                    </td>

                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 13px; font-weight: 400; line-height: 150%;
			padding-top: 20px;
			padding-bottom: 20px;
			color: #999999;
			font-family: sans-serif;" class="footer">

                            This is an system generated e-mail. Please do not reply.
                            <!-- ANALYTICS -->
                            <!-- https://www.google-analytics.com/collect?v=1&tid={{UA-Tracking-ID}}&cid={{Client-ID}}&t=event&ec=email&ea=open&cs={{Campaign-Source}}&cm=email&cn={{Campaign-Name}} -->
                            <img width="1" height="1" border="0" vspace="0" hspace="0"
                                style="margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: block;"
                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/tracker.png" />

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- End of SECTION / BACKGROUND -->
            </td>
        </tr>
    </table>

</body>

</html>', NULL, NULL, NULL, NULL, NULL, N'User Account Credentials')

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (5, N'exam-test-invitation', N'Exam', N'
<html>

<head>
    <meta http-equiv="content-type" content="text/html; charset=utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
    <meta name="format-detection" content="telephone=no" />

    <!-- Responsive Mobile-First Email Template by Konstantin Savchenko, 2015.
	https://github.com/konsav/email-templates/  -->

    <style>
        /* Reset styles */
        body {
            margin: 0;
            padding: 0;
            min-width: 100%;
            width: 100% !important;
            height: 100% !important;
        }

        body,
        table,
        td,
        div,
        p,
        a {
            -webkit-font-smoothing: antialiased;
            text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
            line-height: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
            border-collapse: collapse !important;
            border-spacing: 0;
        }

        img {
            border: 0;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }

        #outlook a {
            padding: 0;
        }

        .ReadMsgBody {
            width: 100%;
        }

        .ExternalClass {
            width: 100%;
        }

        .ExternalClass,
        .ExternalClass p,
        .ExternalClass span,
        .ExternalClass font,
        .ExternalClass td,
        .ExternalClass div {
            line-height: 100%;
        }

        /* Rounded corners for advanced mail clients only */
        @media all and (min-width: 560px) {
            .container {
                border-radius: 8px;
                -webkit-border-radius: 8px;
                -moz-border-radius: 8px;
                -khtml-border-radius: 8px;
            }
        }

        /* Set color for auto links (addresses, dates, etc.) */
        a,
        a:hover {
            color: #127DB3;
        }

        .footer a,
        .footer a:hover {
            color: #999999;
        }
    </style>

    <!-- MESSAGE SUBJECT -->
    <title>Admission Grant</title>

</head>

<!-- BODY -->
<!-- Set message background color (twice) and text color (twice) -->

<body topmargin="0" rightmargin="0" bottommargin="0" leftmargin="0" marginwidth="0" marginheight="0" width="100%" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%; height: 100%; -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%;
	background-color: #F0F0F0;
	color: #000000;" bgcolor="#F0F0F0" text="#000000">

    <!-- SECTION / BACKGROUND -->
    <!-- Set message background color one again -->
    <table width="100%" align="center" border="0" cellpadding="0" cellspacing="0"
        style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%;" class="background">
        <tr>
            <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;"
                bgcolor="#F0F0F0">

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 20px;
			padding-bottom: 20px;">

                            <!-- LOGO -->
                            <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2. URL format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content=logo&utm_campaign={{Campaign-Name}} -->
                            <a href="" name="" style="text-decoration:none" rel="noreferrer" target="_blank"
                                data-saferedirecturl=""><img alt="Eduwity" border="0" height="90"
                                    src="https://res.cloudinary.com/dfrivdini/image/upload/v1724232339/eduwity-logo-black_ja4uoj.svg"
                                    style="display:block;font-family:Arial,sans-serif;font-size:20px;line-height:30px;color:#17a2b8;font-weight:bold"
                                    title="Eduwity Solutions" width="250"></a>

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- WRAPPER / CONTEINER -->
                <!-- Set conteiner background color -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" bgcolor="#FFFFFF" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="container">

                    <!-- HEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 24px; font-weight: bold; line-height: 130%;
			padding-top: 25px;
			color: #000000;
			font-family: sans-serif;" class="header">
                            Exam invitation 
                        </td>
                    </tr>

                    <!-- SUBHEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-bottom: 3px; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 18px; font-weight: 300; line-height: 150%;
			padding-top: 5px;
			color: #000000;
			font-family: sans-serif;" class="subheader">
                            Your exam invitation permission has been granted by {{InstituteName}}
                        </td>
                    </tr>
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade=""
                                style="margin: 0; padding: 0;">
                        </td>
                    </tr>
                    <tr>

                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 25px; 
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Dear {{UserName}} <br>
                            &nbsp;Thank you for your interest in our institute.<br>
                            We would like to take an online test next step in the admission process.
                            <h4> Username: {{UserName}} </h4>
                            <h4> Password: {{Password}} </h4>
                            To access this go ahead with this link using the login details provided.
                        </td>
                    </tr>

                    <!-- BUTTON -->
                    <!-- Set button background color at TD, link/text color at A and TD, font family ("sans-serif" or "Georgia, serif") at TD. For verification codes add "letter-spacing: 5px;". Link format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content={{Button-Name}}&utm_campaign={{Campaign-Name}} -->

                    <tr>
                        <td align="center" valign="top"
                            style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;     padding-top: 25px;     padding-bottom: 5px;"
                            class="button"><a href="https://matsit.bnspur.com/external/admission-form" target="_blank"
                                style="text-decoration: none;">
                                <table border="0" cellpadding="0" cellspacing="0" align="center"
                                    style="max-width: 240px; min-width: 120px; border-collapse: collapse; border-spacing: 0; padding: 0;">
                                    <tr>
                                        <td align="center" valign="middle"
                                            style="padding: 12px 24px; margin: 0; text-decoration: none; border-collapse: collapse; border-spacing: 0; border-radius: 4px; -webkit-border-radius: 4px; -moz-border-radius: 4px; -khtml-border-radius: 4px;"
                                            bgcolor="#1e1e2d"><a target="_blank"
                                                style="text-decoration: none;       color: #FFFFFF; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 120%;"
                                                href="https://matsit.bnspur.com"> Login </a> </td>
                                    </tr>
                                </table>
                            </a> </td>
                    </tr>
                    <!-- LINE -->
                    <!-- Set line color -->
                    <!-- Set line color -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade
                                style="margin: 0; padding: 0;" />
                        </td>
                    </tr>

                    <!-- PARAGRAPH -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 20px;
			padding-bottom: 25px;
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Have a&nbsp;question? <a href="mailto:info@eduwity.com" target="_blank"
                                style="color: #127DB3; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 160%;">info@eduwity.com</a>
                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

        
                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <!-- SOCIAL NETWORKS -->
                    <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2 -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="social-icons">
                            <table width="256" border="0" cellpadding="0" cellspacing="0" align="center"
                                style="border-collapse: collapse; border-spacing: 0; padding: 0;">
                                <tr>

                                    <!-- ICON 1 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.facebook.com/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="F" title="Facebook" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/facebook.png"></a>
                                    </td>

                                    <!-- ICON 2 -->
                                    <!-- <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://twitter.com/EduwityS"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="T" title="Twitter" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/twitter.png"></a>
                                    </td> -->

                                    <!-- ICON 3 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.linkedin.com/company/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="G" title="Google Plus" width="44" height="44"
                                                src="https://res.cloudinary.com/dhvau577p/image/upload/v1630925082/linkedin-112_yce80z.png"></a>
                                    </td>

                                    <!-- ICON 4 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.instagram.com/eduwity/"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="I" title="Instagram" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/instagram.png"></a>
                                    </td>

                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 13px; font-weight: 400; line-height: 150%;
			padding-top: 20px;
			padding-bottom: 20px;
			color: #999999;
			font-family: sans-serif;" class="footer">

                            This is an system generated e-mail. Please do not reply.
                            <!-- ANALYTICS -->
                            <!-- https://www.google-analytics.com/collect?v=1&tid={{UA-Tracking-ID}}&cid={{Client-ID}}&t=event&ec=email&ea=open&cs={{Campaign-Source}}&cm=email&cn={{Campaign-Name}} -->
                            <img width="1" height="1" border="0" vspace="0" hspace="0"
                                style="margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: block;"
                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/tracker.png" />

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- End of SECTION / BACKGROUND -->
            </td>
        </tr>
    </table>

</body>

</html>', NULL, NULL, NULL, NULL, NULL, N'Admission test acknowledgement')

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (6, N'send-mail', N'Mail', N'<html lang="en"> <body> <div style="margin:0px;padding:0px"> <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%"> <tbody>  <tr> <td align="center"> <table align="center" border="0" cellpadding="0" cellspacing="0"> <tbody> <tr> <td height="50" style="line-height:1px;font-size:1px"> </td> </tr> <tr> <td align="center" valign="top"> <table align="center" border="0" cellpadding="0" cellspacing="0"> <tbody> <tr> <td height="10" style="line-height:1px;font-size:1px"> </td> <a href="" name="" style="text-decoration:none" rel="noreferrer" target="_blank" data-saferedirecturl=""> <img alt="BNSpur" border="0" height="90" src="https://res.cloudinary.com/dfvgduvjt/image/upload/v1587373616/beraimlabs_e9gtab.jpg" style="display:block;font-family:Arial,sans-serif;font-size:20px;line-height:30px;color:#17a2b8;font-weight:bold" title="Eduwity" width="250"> </a> </td> </tr> </tbody> </table> </td> </tr>  <tr> <td align="center" valign="top"> <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%"> <tbody> <tr> <td align="center" valign="top"> <table align="right" border="0" cellpadding="0" cellspacing="0" s dir="ltr" width="300"> <tbody> <tr> <td height="50" style="font-size:1px;line-height:1px"> </td> </tr> <tr> <td align="center" valign="top"> <a href="" name="" rel="noreferrer" target="_blank" data-saferedirecturl=""> <img alt="BNSpur" border="0" class="" height="60" src="https://res.cloudinary.com/dfvgduvjt/image/upload/v1589440058/BNSpur_logo_v2_cigkdv.png" style="display:block" title="Welcome to join.me" > </a> </td> </tr> </tbody> </table> <table align="left" border="0" cellpadding="0" cellspacing="0" class="" dir="ltr" width="300"> <tbody> <tr> <td align="center" bgcolor="#ffffff" height="100" valign="top"> <table align="center" border="0" cellpadding="0" cellspacing="0" width="300"> <tbody>  </tbody> </table> </td> </tr> </tbody> </table> </td> </tr> </tbody> </table> </td> </tr>   </tbody> </table> </div> </body> </html>', NULL, NULL, NULL, NULL, NULL, NULL)

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (7, N'meeting-mail', N'Meeting', N' 
<html>

<head>
    <meta http-equiv="content-type" content="text/html; charset=utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
    <meta name="format-detection" content="telephone=no" />

    <!-- Responsive Mobile-First Email Template by Konstantin Savchenko, 2015.
	https://github.com/konsav/email-templates/  -->

    <style>
        /* Reset styles */
        body {
            margin: 0;
            padding: 0;
            min-width: 100%;
            width: 100% !important;
            height: 100% !important;
        }

        body,
        table,
        td,
        div,
        p,
        a {
            -webkit-font-smoothing: antialiased;
            text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
            line-height: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
            border-collapse: collapse !important;
            border-spacing: 0;
        }

        img {
            border: 0;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }

        #outlook a {
            padding: 0;
        }

        .ReadMsgBody {
            width: 100%;
        }

        .ExternalClass {
            width: 100%;
        }

        .ExternalClass,
        .ExternalClass p,
        .ExternalClass span,
        .ExternalClass font,
        .ExternalClass td,
        .ExternalClass div {
            line-height: 100%;
        }

        /* Rounded corners for advanced mail clients only */
        @media all and (min-width: 560px) {
            .container {
                border-radius: 8px;
                -webkit-border-radius: 8px;
                -moz-border-radius: 8px;
                -khtml-border-radius: 8px;
            }
        }

        /* Set color for auto links (addresses, dates, etc.) */
        a,
        a:hover {
            color: #127DB3;
        }

        .footer a,
        .footer a:hover {
            color: #999999;
        }
    </style>

    <!-- MESSAGE SUBJECT -->
    <!-- <title>Admission Grant</title> -->

</head>

<!-- BODY -->
<!-- Set message background color (twice) and text color (twice) -->

<body topmargin="0" rightmargin="0" bottommargin="0" leftmargin="0" marginwidth="0" marginheight="0" width="100%" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%; height: 100%; -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%;
	background-color: #F0F0F0;
	color: #000000;" bgcolor="#F0F0F0" text="#000000">

    <!-- SECTION / BACKGROUND -->
    <!-- Set message background color one again -->
    <table width="100%" align="center" border="0" cellpadding="0" cellspacing="0"
        style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%;" class="background">
        <tr>
            <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;"
                bgcolor="#F0F0F0">

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 20px;
			padding-bottom: 20px;">

                            <!-- LOGO -->
                            <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2. URL format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content=logo&utm_campaign={{Campaign-Name}} -->
                            <a href="" name="" style="text-decoration:none" rel="noreferrer" target="_blank"
                                data-saferedirecturl=""><img alt="Eduwity" border="0" height="90"
                                    src="https://res.cloudinary.com/dfrivdini/image/upload/v1724232339/eduwity-logo-black_ja4uoj.svg"
                                    style="display:block;font-family:Arial,sans-serif;font-size:20px;line-height:30px;color:#17a2b8;font-weight:bold"
                                    title="Eduwity Solutions" width="250"></a>

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- WRAPPER / CONTEINER -->
                <!-- Set conteiner background color -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" bgcolor="#FFFFFF" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="container">

                    <!-- HEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 24px; font-weight: bold; line-height: 130%;
			padding-top: 25px;
			color: #000000;
			font-family: sans-serif;" class="header">
                            Meeting invitation 
                        </td>
                    </tr>

                    <!-- SUBHEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-bottom: 3px; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 18px; font-weight: 300; line-height: 150%;
			padding-top: 5px;
			color: #000000;
			font-family: sans-serif;" class="subheader">
                            Your meeting invitation permission has been granted by {{InstituteName}}
                        </td>
                    </tr>
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade=""
                                style="margin: 0; padding: 0;">
                        </td>
                    </tr>
                    <tr>

                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 25px; 
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Dear {{UserName}} <br>
                            &nbsp;Please Join meeting on {{MeetingTopic}} hosted by {{MeetingHostName}} using following credentials on zoom
 
                            <h4>MeetingNumber: {{MeetingNumber}}</h4>
                             
                            <h4>MeetingPassword: {{MeetingPassword}}</h4>
                            To access this go ahead with this link using the login details provided.
                        </td>
                    </tr>

                    <!-- BUTTON -->
                    <!-- Set button background color at TD, link/text color at A and TD, font family ("sans-serif" or "Georgia, serif") at TD. For verification codes add "letter-spacing: 5px;". Link format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content={{Button-Name}}&utm_campaign={{Campaign-Name}} -->

                    <tr>
                        <td align="center" valign="top"
                            style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;     padding-top: 25px;     padding-bottom: 5px;"
                            class="button"><a href="https://matsit.bnspur.com/external/admission-form" target="_blank"
                                style="text-decoration: none;">
                                <table border="0" cellpadding="0" cellspacing="0" align="center"
                                    style="max-width: 240px; min-width: 120px; border-collapse: collapse; border-spacing: 0; padding: 0;">
                                    <tr>
                                        <td align="center" valign="middle"
                                            style="padding: 12px 24px; margin: 0; text-decoration: none; border-collapse: collapse; border-spacing: 0; border-radius: 4px; -webkit-border-radius: 4px; -moz-border-radius: 4px; -khtml-border-radius: 4px;"
                                            bgcolor="#1e1e2d"><a target="_blank"
                                                style="text-decoration: none;       color: #FFFFFF; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 120%;"
                                                href="https://matsit.bnspur.com"> Login </a> </td>
                                    </tr>
                                </table>
                            </a> </td>
                    </tr>
                    <!-- LINE -->
                    <!-- Set line color -->
                    <!-- Set line color -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade
                                style="margin: 0; padding: 0;" />
                        </td>
                    </tr>

                    <!-- PARAGRAPH -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 20px;
			padding-bottom: 25px;
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Have a&nbsp;question? <a href="mailto:info@eduwity.com" target="_blank"
                                style="color: #127DB3; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 160%;">info@eduwity.com</a>
                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

               
                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <!-- SOCIAL NETWORKS -->
                    <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2 -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="social-icons">
                            <table width="256" border="0" cellpadding="0" cellspacing="0" align="center"
                                style="border-collapse: collapse; border-spacing: 0; padding: 0;">
                                <tr>

                                    <!-- ICON 1 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.facebook.com/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="F" title="Facebook" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/facebook.png"></a>
                                    </td>

                                    <!-- ICON 2 -->
                                    <!-- <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://twitter.com/EduwityS"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="T" title="Twitter" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/twitter.png"></a>
                                    </td> -->

                                    <!-- ICON 3 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.linkedin.com/company/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="G" title="Google Plus" width="44" height="44"
                                                src="https://res.cloudinary.com/dhvau577p/image/upload/v1630925082/linkedin-112_yce80z.png"></a>
                                    </td>

                                    <!-- ICON 4 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.instagram.com/eduwity/"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="I" title="Instagram" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/instagram.png"></a>
                                    </td>

                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 13px; font-weight: 400; line-height: 150%;
			padding-top: 20px;
			padding-bottom: 20px;
			color: #999999;
			font-family: sans-serif;" class="footer">

                            This is an system generated e-mail. Please do not reply.
                            <!-- ANALYTICS -->
                            <!-- https://www.google-analytics.com/collect?v=1&tid={{UA-Tracking-ID}}&cid={{Client-ID}}&t=event&ec=email&ea=open&cs={{Campaign-Source}}&cm=email&cn={{Campaign-Name}} -->
                            <img width="1" height="1" border="0" vspace="0" hspace="0"
                                style="margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: block;"
                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/tracker.png" />

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- End of SECTION / BACKGROUND -->
            </td>
        </tr>
    </table>

</body>

</html>', NULL, NULL, NULL, NULL, NULL, N'Meeting Invitation')

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (8, N'reset-password', N'Login', N' 
<html>

<head>
    <meta http-equiv="content-type" content="text/html; charset=utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
    <meta name="format-detection" content="telephone=no" />

    <!-- Responsive Mobile-First Email Template by Konstantin Savchenko, 2015.
	https://github.com/konsav/email-templates/  -->

    <style>
        /* Reset styles */
        body {
            margin: 0;
            padding: 0;
            min-width: 100%;
            width: 100% !important;
            height: 100% !important;
        }

        body,
        table,
        td,
        div,
        p,
        a {
            -webkit-font-smoothing: antialiased;
            text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
            line-height: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
            border-collapse: collapse !important;
            border-spacing: 0;
        }

        img {
            border: 0;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }

        #outlook a {
            padding: 0;
        }

        .ReadMsgBody {
            width: 100%;
        }

        .ExternalClass {
            width: 100%;
        }

        .ExternalClass,
        .ExternalClass p,
        .ExternalClass span,
        .ExternalClass font,
        .ExternalClass td,
        .ExternalClass div {
            line-height: 100%;
        }

        /* Rounded corners for advanced mail clients only */
        @media all and (min-width: 560px) {
            .container {
                border-radius: 8px;
                -webkit-border-radius: 8px;
                -moz-border-radius: 8px;
                -khtml-border-radius: 8px;
            }
        }

        /* Set color for auto links (addresses, dates, etc.) */
        a,
        a:hover {
            color: #127DB3;
        }

        .footer a,
        .footer a:hover {
            color: #999999;
        }
    </style>

    <!-- MESSAGE SUBJECT -->
    <!-- <title>Admission Grant</title> -->

</head>

<!-- BODY -->
<!-- Set message background color (twice) and text color (twice) -->

<body topmargin="0" rightmargin="0" bottommargin="0" leftmargin="0" marginwidth="0" marginheight="0" width="100%" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%; height: 100%; -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%;
	background-color: #F0F0F0;
	color: #000000;" bgcolor="#F0F0F0" text="#000000">

    <!-- SECTION / BACKGROUND -->
    <!-- Set message background color one again -->
    <table width="100%" align="center" border="0" cellpadding="0" cellspacing="0"
        style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%;" class="background">
        <tr>
            <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;"
                bgcolor="#F0F0F0">

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 20px;
			padding-bottom: 20px;">

                            <!-- LOGO -->
                            <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2. URL format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content=logo&utm_campaign={{Campaign-Name}} -->
                            <a href="" name="" style="text-decoration:none" rel="noreferrer" target="_blank"
                                data-saferedirecturl=""><img alt="Eduwity" border="0" height="90"
                                    src="https://res.cloudinary.com/dfrivdini/image/upload/v1724232339/eduwity-logo-black_ja4uoj.svg"
                                    style="display:block;font-family:Arial,sans-serif;font-size:20px;line-height:30px;color:#17a2b8;font-weight:bold"
                                    title="Eduwity Solutions" width="250"></a>

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- WRAPPER / CONTEINER -->
                <!-- Set conteiner background color -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" bgcolor="#FFFFFF" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="container">

                    <!-- HEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 24px; font-weight: bold; line-height: 130%;
			padding-top: 25px;
			color: #000000;
			font-family: sans-serif;" class="header">
                            Reset Password
                        </td>
                    </tr>

                    <!-- SUBHEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-bottom: 3px; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 18px; font-weight: 300; line-height: 150%;
			padding-top: 5px;
			color: #000000;
			font-family: sans-serif;" class="subheader">
                            Your password has been changed
                        </td>
                    </tr>
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade=""
                                style="margin: 0; padding: 0;">
                        </td>
                    </tr>
                    <tr>

                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 25px; 
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Dear {{UserName}} <br>
                            &nbsp;Your password has changed successfully.<br>
                            To access this go ahead with this link using the login details provided.
                        </td>
                    </tr>

                    <!-- BUTTON -->
                    <!-- Set button background color at TD, link/text color at A and TD, font family ("sans-serif" or "Georgia, serif") at TD. For verification codes add "letter-spacing: 5px;". Link format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content={{Button-Name}}&utm_campaign={{Campaign-Name}} -->

                    <tr>
                        <td align="center" valign="top"
                            style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;     padding-top: 25px;     padding-bottom: 5px;"
                            class="button"><a href="{{FrontendLink}}" target="_blank"
                                style="text-decoration: none;">
                                <table border="0" cellpadding="0" cellspacing="0" align="center"
                                    style="max-width: 240px; min-width: 120px; border-collapse: collapse; border-spacing: 0; padding: 0;">
                                    <tr>
                                        <td align="center" valign="middle"
                                            style="padding: 12px 24px; margin: 0; text-decoration: none; border-collapse: collapse; border-spacing: 0; border-radius: 4px; -webkit-border-radius: 4px; -moz-border-radius: 4px; -khtml-border-radius: 4px;"
                                            bgcolor="#1e1e2d"><a target="_blank"
                                                style="text-decoration: none;       color: #FFFFFF; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 120%;"
                                                href="{{FrontendLink}}"> Login </a> </td>
                                    </tr>
                                </table>
                            </a> </td>
                    </tr>
                    <!-- LINE -->
                    <!-- Set line color -->
                    <!-- Set line color -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade
                                style="margin: 0; padding: 0;" />
                        </td>
                    </tr>

                    <!-- PARAGRAPH -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 20px;
			padding-bottom: 25px;
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Have a&nbsp;question? <a href="mailto:info@eduwity.com" target="_blank"
                                style="color: #127DB3; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 160%;">info@eduwity.com</a>
                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <!-- SOCIAL NETWORKS -->
                    <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2 -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="social-icons">
                            <table width="256" border="0" cellpadding="0" cellspacing="0" align="center"
                                style="border-collapse: collapse; border-spacing: 0; padding: 0;">
                                <tr>

                                    <!-- ICON 1 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.facebook.com/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="F" title="Facebook" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/facebook.png"></a>
                                    </td>

                                    <!-- ICON 2 -->
                                    <!-- <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://twitter.com/EduwityS"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="T" title="Twitter" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/twitter.png"></a>
                                    </td> -->

                                    <!-- ICON 3 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.linkedin.com/company/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="G" title="Google Plus" width="44" height="44"
                                                src="https://res.cloudinary.com/dhvau577p/image/upload/v1630925082/linkedin-112_yce80z.png"></a>
                                    </td>

                                    <!-- ICON 4 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.instagram.com/eduwity/"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="I" title="Instagram" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/instagram.png"></a>
                                    </td>

                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 13px; font-weight: 400; line-height: 150%;
			padding-top: 20px;
			padding-bottom: 20px;
			color: #999999;
			font-family: sans-serif;" class="footer">

                            This is an system generated e-mail. Please do not reply.
                            <!-- ANALYTICS -->
                            <!-- https://www.google-analytics.com/collect?v=1&tid={{UA-Tracking-ID}}&cid={{Client-ID}}&t=event&ec=email&ea=open&cs={{Campaign-Source}}&cm=email&cn={{Campaign-Name}} -->
                            <img width="1" height="1" border="0" vspace="0" hspace="0"
                                style="margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: block;"
                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/tracker.png" />

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- End of SECTION / BACKGROUND -->
            </td>
        </tr>
    </table>

</body>

</html>', NULL, NULL, NULL, NULL, NULL, N'Password Change Success')

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (9, N'reset-password-verification', N'Login', N'
<html>

<head>
    <meta http-equiv="content-type" content="text/html; charset=utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0;">
    <meta name="format-detection" content="telephone=no" />

    <!-- Responsive Mobile-First Email Template by Konstantin Savchenko, 2015.
	https://github.com/konsav/email-templates/  -->

    <style>
        /* Reset styles */
        body {
            margin: 0;
            padding: 0;
            min-width: 100%;
            width: 100% !important;
            height: 100% !important;
        }

        body,
        table,
        td,
        div,
        p,
        a {
            -webkit-font-smoothing: antialiased;
            text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
            line-height: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
            border-collapse: collapse !important;
            border-spacing: 0;
        }

        img {
            border: 0;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }

        #outlook a {
            padding: 0;
        }

        .ReadMsgBody {
            width: 100%;
        }

        .ExternalClass {
            width: 100%;
        }

        .ExternalClass,
        .ExternalClass p,
        .ExternalClass span,
        .ExternalClass font,
        .ExternalClass td,
        .ExternalClass div {
            line-height: 100%;
        }

        /* Rounded corners for advanced mail clients only */
        @media all and (min-width: 560px) {
            .container {
                border-radius: 8px;
                -webkit-border-radius: 8px;
                -moz-border-radius: 8px;
                -khtml-border-radius: 8px;
            }
        }

        /* Set color for auto links (addresses, dates, etc.) */
        a,
        a:hover {
            color: #127DB3;
        }

        .footer a,
        .footer a:hover {
            color: #999999;
        }
    </style>

    <!-- MESSAGE SUBJECT -->
    <!-- <title>Admission Grant</title> -->

</head>

<!-- BODY -->
<!-- Set message background color (twice) and text color (twice) -->

<body topmargin="0" rightmargin="0" bottommargin="0" leftmargin="0" marginwidth="0" marginheight="0" width="100%" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%; height: 100%; -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%;
	background-color: #F0F0F0;
	color: #000000;" bgcolor="#F0F0F0" text="#000000">

    <!-- SECTION / BACKGROUND -->
    <!-- Set message background color one again -->
    <table width="100%" align="center" border="0" cellpadding="0" cellspacing="0"
        style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%;" class="background">
        <tr>
            <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;"
                bgcolor="#F0F0F0">

                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 20px;
			padding-bottom: 20px;">

                            <!-- LOGO -->
                            <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2. URL format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content=logo&utm_campaign={{Campaign-Name}} -->
                            <a href="" name="" style="text-decoration:none" rel="noreferrer" target="_blank"
                                data-saferedirecturl=""><img alt="Eduwity" border="0" height="90"
                                    src="https://res.cloudinary.com/dfrivdini/image/upload/v1724232339/eduwity-logo-black_ja4uoj.svg"
                                    style="display:block;font-family:Arial,sans-serif;font-size:20px;line-height:30px;color:#17a2b8;font-weight:bold"
                                    title="Eduwity Solutions" width="250"></a>

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- WRAPPER / CONTEINER -->
                <!-- Set conteiner background color -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" bgcolor="#FFFFFF" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="container">

                    <!-- HEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 24px; font-weight: bold; line-height: 130%;
			padding-top: 25px;
			color: #000000;
			font-family: sans-serif;" class="header">
                            User Verification 
                        </td>
                    </tr>

                    <!-- SUBHEADER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif") -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-bottom: 3px; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 18px; font-weight: 300; line-height: 150%;
			padding-top: 5px;
			color: #000000;
			font-family: sans-serif;" class="subheader">
                            User verification code has been sent by {{InstituteName}}
                        </td>
                    </tr>
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade=""
                                style="margin: 0; padding: 0;">
                        </td>
                    </tr>
                    <tr>

                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 25px; 
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Dear {{UserName}} <br>
                            &nbsp;This is verification code for your Password Change Request.<br>
                            <h4>Verification Code: {{VerificationCode}}</h4>
                            To access this go ahead with this link using the login details provided.
                        </td>
                    </tr>

                    <!-- BUTTON -->
                    <!-- Set button background color at TD, link/text color at A and TD, font family ("sans-serif" or "Georgia, serif") at TD. For verification codes add "letter-spacing: 5px;". Link format: http://domain.com/?utm_source={{Campaign-Source}}&utm_medium=email&utm_content={{Button-Name}}&utm_campaign={{Campaign-Name}} -->

                    <tr>
                        <td align="center" valign="top"
                            style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;     padding-top: 25px;     padding-bottom: 5px;"
                            class="button"><a href="{{FrontendLink}}" target="_blank"
                                style="text-decoration: none;">
                                <table border="0" cellpadding="0" cellspacing="0" align="center"
                                    style="max-width: 240px; min-width: 120px; border-collapse: collapse; border-spacing: 0; padding: 0;">
                                    <tr>
                                        <td align="center" valign="middle"
                                            style="padding: 12px 24px; margin: 0; text-decoration: none; border-collapse: collapse; border-spacing: 0; border-radius: 4px; -webkit-border-radius: 4px; -moz-border-radius: 4px; -khtml-border-radius: 4px;"
                                            bgcolor="#1e1e2d"><a href="{{FrontendLink}}" target="_blank"
                                                style="text-decoration: none;       color: #FFFFFF; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 120%;"
                                                > Login </a> </td>
                                    </tr>
                                </table>
                            </a> </td>
                    </tr>
                    <!-- LINE -->
                    <!-- Set line color -->
                    <!-- Set line color -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="line">
                            <hr color="#E0E0E0" align="center" width="100%" size="1" noshade
                                style="margin: 0; padding: 0;" />
                        </td>
                    </tr>

                    <!-- PARAGRAPH -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 17px; font-weight: 400; line-height: 160%;
			padding-top: 20px;
			padding-bottom: 25px;
			color: #000000;
			font-family: sans-serif;" class="paragraph">
                            Have a&nbsp;question? <a href="mailto:info@eduwity.com" target="_blank"
                                style="color: #127DB3; font-family: sans-serif; font-size: 17px; font-weight: 400; line-height: 160%;">info@eduwity.com</a>
                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

             
                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="560" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
	max-width: 560px;" class="wrapper">

                    <!-- SOCIAL NETWORKS -->
                    <!-- Image text color should be opposite to background color. Set your url, image src, alt and title. Alt text should fit the image size. Real image size should be x2 -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%;
			padding-top: 25px;" class="social-icons">
                            <table width="256" border="0" cellpadding="0" cellspacing="0" align="center"
                                style="border-collapse: collapse; border-spacing: 0; padding: 0;">
                                <tr>

                                    <!-- ICON 1 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.facebook.com/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="F" title="Facebook" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/facebook.png"></a>
                                    </td>

                                    <!-- ICON 2 -->
                                    <!-- <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://twitter.com/EduwityS"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="T" title="Twitter" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/twitter.png"></a>
                                    </td> -->

                                    <!-- ICON 3 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.linkedin.com/company/eduwity"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="G" title="Google Plus" width="44" height="44"
                                                src="https://res.cloudinary.com/dhvau577p/image/upload/v1630925082/linkedin-112_yce80z.png"></a>
                                    </td>

                                    <!-- ICON 4 -->
                                    <td align="center" valign="middle"
                                        style="margin: 0; padding: 0; padding-left: 10px; padding-right: 10px; border-collapse: collapse; border-spacing: 0;">
                                        <a target="_blank" href="https://www.instagram.com/eduwity/"
                                            style="text-decoration: none;"><img border="0" vspace="0" hspace="0" style="padding: 0; margin: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: inline-block;
					color: #000000;" alt="I" title="Instagram" width="44" height="44"
                                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/social-icons/instagram.png"></a>
                                    </td>

                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- FOOTER -->
                    <!-- Set text color and font family ("sans-serif" or "Georgia, serif"). Duplicate all text styles in links, including line-height -->
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; padding-left: 6.25%; padding-right: 6.25%; width: 87.5%; font-size: 13px; font-weight: 400; line-height: 150%;
			padding-top: 20px;
			padding-bottom: 20px;
			color: #999999;
			font-family: sans-serif;" class="footer">

                            This is an system generated e-mail. Please do not reply.
                            <!-- ANALYTICS -->
                            <!-- https://www.google-analytics.com/collect?v=1&tid={{UA-Tracking-ID}}&cid={{Client-ID}}&t=event&ec=email&ea=open&cs={{Campaign-Source}}&cm=email&cn={{Campaign-Name}} -->
                            <img width="1" height="1" border="0" vspace="0" hspace="0"
                                style="margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; display: block;"
                                src="https://raw.githubusercontent.com/konsav/email-templates/master/images/tracker.png" />

                        </td>
                    </tr>

                    <!-- End of WRAPPER -->
                </table>

                <!-- End of SECTION / BACKGROUND -->
            </td>
        </tr>
    </table>

</body>

</html>', NULL, NULL, NULL, NULL, NULL, N'Your Verification Code')

INSERT [dbo].[EmailTemplate] ([Id], [Name], [Module], [Html], [BranchId], [UpdatedBy], [UpdatedOn], [CreatedBy], [CreatedOn], [EmailSubject]) VALUES (10, N'user-agreement', N'Policy', N'<h1> Privacy Policy for [YOUR SITE TITLE]</h1>
<p> If you require any more information or have any questions about our privacy policy, please feel free to contact us by email at [CONTACT@YOUREMAIL.COM].</p>
<p>At [YOUR SITE URL] we consider the privacy of our visitors to be extremely important. This privacy policy document describes in detail the types of personal information is collected and recorded by [YOUR SITE URL] and how we use it. </p>
<p> <b>Log Files</b><br /> Like many other Web sites, [YOUR SITE URL] makes use of log files. These files merely logs visitors to the site – usually a standard procedure for hosting companies and a part of hosting services''s analytics. The information inside the log files includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date/time stamp, referring/exit pages, and possibly the number of clicks. This information is used to analyze trends, administer the site, track user''s movement around the site, and gather demographic information. IP addresses, and other such information are not linked to any information that is personally identifiable. </p>
<p> <b>Cookies and Web Beacons</b><br />[YOUR SITE URL] uses cookies to store information about visitors'' preferences, to record user-specific information on which pages the site visitor accesses or visits, and to personalize or customize our web page content based upon visitors'' browser type or other information that the visitor sends via their browser. </p>
<p><b>DoubleClick DART Cookie</b><br /> </p>
<p>
→ Google, as a third party vendor, uses cookies to serve ads on [YOUR SITE URL].<br /><br />
→ Google''s use of the DART cookie enables it to serve ads to our site''s visitors based upon their visit to [YOUR SITE URL] and other sites on the Internet. <br /><br />
→ Users may opt out of the use of the DART cookie by visiting the Google ad and content network privacy policy at the following URL – <a href="http://www.google.com/privacy_ads.html">http://www.google.com/privacy_ads.html</a> </p>
<p><b>Our Advertising Partners</b><br /> </p>
<p> Some of our advertising partners may use cookies and web beacons on our site. Our advertising partners include ……. <br /></p>
<ul>
<li>Google</li>
<li>Commission Junction</li>
<li>Amazon</li>
<li>Adbrite</li>
<li>Clickbank</li>
<li>Yahoo! Publisher Network</li>
<li>Chitika</li>
<li>Kontera</li>
</ul>
<p><em>While each of these advertising partners has their own Privacy Policy for their site, an updated and hyperlinked resource is maintained here: <a href="https://www.privacypolicyonline.com/privacy-policy-links/">Privacy Policy Links</a>.<br /> <br />
You may consult this listing to find the privacy policy for each of the advertising partners of [YOUR SITE URL].</em></p>
<p> These third-party ad servers or ad networks use technology in their respective advertisements and links that appear on [YOUR SITE URL] and which are sent directly to your browser. They automatically receive your IP address when this occurs. Other technologies (such as cookies, JavaScript, or Web Beacons) may also be used by our site''s third-party ad networks to measure the effectiveness of their advertising campaigns and/or to personalize the advertising content that you see on the site. </p>
<p> [YOUR SITE URL] has no access to or control over these cookies that are used by third-party advertisers. </p>
</p>
<p><b>Third Party Privacy Policies</b><br />
You should consult the respective privacy policies of these third-party ad servers for more detailed information on their practices as well as for instructions about how to opt-out of certain practices. [YOUR SITE URL]''s privacy policy does not apply to, and we cannot control the activities of, such other advertisers or web sites. You may find a comprehensive listing of these privacy policies and their links here: <a href="https://www.privacypolicyonline.com/privacy-policy-links/" title="Privacy Policy Links">Privacy Policy Links</a>.</p>
<p> If you wish to disable cookies, you may do so through your individual browser options. More detailed information about cookie management with specific web browsers can be found at the browsers'' respective websites. <a href="https://www.privacypolicyonline.com/what-are-cookies/" >What Are Cookies?</a></p>
<p><strong>Children''s Information</strong><br />We believe it is important to provide added protection for children online. We encourage parents and guardians to spend time online with their children to observe, participate in and/or monitor and guide their online activity.<br />
[YOUR SITE URL] does not knowingly collect any personally identifiable information from children under the age of 13.  If a parent or guardian believes that [YOUR SITE URL] has in its database the personally-identifiable information of a child under the age of 13, please contact us immediately (using the contact in the first paragraph) and we will use our best efforts to promptly remove such information from our records.</p>
<p>
<b>Online Privacy Policy Only</b><br />
This privacy policy applies only to our online activities and is valid for visitors to our website and regarding information shared and/or collected there.<br />
This policy does not apply to any information collected offline or via channels other than this website.</p>
<p><b>Consent</b><br />
By using our website, you hereby consent to our privacy policy and agree to its terms.
</p>
<p><b>Update</b><br />This Privacy Policy was last updated on: Nov 1st, 2019. Should we update, amend or make any changes to our privacy policy, those changes will be posted here.</p>
<p><!-- END of Privacy Policy || Generated by http://www.PrivacyPolicyOnline.com || --></p>
<p>', NULL, NULL, NULL, NULL, NULL, NULL)

SET IDENTITY_INSERT [dbo].[EmailTemplate] OFF

SET IDENTITY_INSERT [dbo].[PermissionSet] ON 

INSERT [dbo].[PermissionSet] ([Id], [RoleId], [AccessJson], [BranchId], [CrmBranchId], [Name], [CreatedBy], [UpdatedBy], [CreatedOn], [UpdatedOn]) VALUES (7, 13, N'[{"index":1,"label":"Manage Application Forms","access":"r"}]', 0, 0, N'Default', NULL, NULL, NULL, NULL)

INSERT [dbo].[PermissionSet] ([Id], [RoleId], [AccessJson], [BranchId], [CrmBranchId], [Name], [CreatedBy], [UpdatedBy], [CreatedOn], [UpdatedOn]) VALUES (6, 12, N'[{"index":1,"label":"Manage Counsellor Users","access":"r"},{"index":2,"label":"Manage Leads","access":"w"},{"index":3,"label":"Manage Applications","access":"w"},{"index":4,"label":"Manage Campaign","access":"r"}]', 0, 0, N'Default', NULL, NULL, NULL, NULL)

INSERT [dbo].[PermissionSet] ([Id], [RoleId], [AccessJson], [BranchId], [CrmBranchId], [Name], [CreatedBy], [UpdatedBy], [CreatedOn], [UpdatedOn]) VALUES (5, 8, N'[{"index":1,"label":"Manage Buses","access":"r"}, {"index":2,"label":"Manage Complaint","access":"w"}, {"index":3,"label":"Manage Holidays","access":"r"}]', 0, 0, N'Default', NULL, NULL, NULL, NULL)

INSERT [dbo].[PermissionSet] ([Id], [RoleId], [AccessJson], [BranchId], [CrmBranchId], [Name], [CreatedBy], [UpdatedBy], [CreatedOn], [UpdatedOn]) VALUES (4, 7, N'[{"index":3,"label":"Manage Attendance","access":"r"}, {"index":4,"label":"Manage Manual Attendance","access":"r"}, {"index":5,"label":"Manage Timetable","access":"r"}, {"index":6,"label":"Manage Meetings","access":"r"}, {"index":7,"label":"Manage Exam","access":"r"}, {"index":8,"label":"Manage Marks","access":"r"}, {"index":9,"label":"Manage Ptm","access":"r"}, {"index":10,"label":"Manage Books","access":"r"}, {"index":11,"label":"Manage Notes","access":"w"}, {"index":12,"label":"Manage Leave","access":"w"}, {"index":13,"label":"Manage Seminar And Workshops","access":"r"}, {"index":14,"label":"Manage Functions","access":"r"}, {"index":15,"label":"Manage Holidays","access":"r"}, {"index":16,"label":"Manage Task","access":"w"}, {"index":17,"label":"Upload Assignment","access":"w"}, {"index":18,"label":"Manage Complaint","access":"w"}, {"index":19,"label":"Manage Study Material","access":"w"}, {"index":20,"label":"Manage Syllabus","access":"r"}, {"index":21,"label":"Give Exam","access":"w"},{"index":22,"label":"Download Result","access":"w"},{"index":23,"label":"Upload User Document","access":"w"},{"index":24,"label":"Manage Calendar","access":"w"},{"index":25,"label":"Manage Notice Board","access":"r"},{"index":26,"label":"Download Study Material","access":"w"},{"index":27,"label":"Manage Fees Payment","access":"w"},{"index":28,"label":"Manage Event","access":"r"},{"index":29,"label":"Manage Mail","access":"w"},{"index":30,"label":"Can Issue Book","access":"r"},{"index":41,"label":"Can Review Book","access":"w"},{"index":42,"label":"Pay Fees","access":"w"}]', 0, 0, N'Default', NULL, NULL, NULL, NULL)

INSERT [dbo].[PermissionSet] ([Id], [RoleId], [AccessJson], [BranchId], [CrmBranchId], [Name], [CreatedBy], [UpdatedBy], [CreatedOn], [UpdatedOn]) VALUES (3, 6, N'[{"index":1,"label":"Manage Sections","access":"r"}, {"index":2,"label":"Manage Student User","access":"w"}, {"index":3,"label":"Manage Classes","access":"r"}, {"index":4,"label":"Manage Subjects","access":"r"}, {"index":5,"label":"Manage Attendance","access":"w"}, {"index":6,"label":"Manage Manual Attendance","access":"w"}, {"index":7,"label":"Manage Timetable","access":"w"}, {"index":8,"label":"Manage Meetings","access":"r"}, {"index":9,"label":"Manage Mail","access":"w"}, {"index":10,"label":"Manage Exam","access":"w"}, {"index":11,"label":"Manage Marks","access":"w"}, {"index":12,"label":"Manage Ptm","access":"w"}, {"index":13,"label":"Manage Books","access":"r"}, {"index":14,"label":"Manage Notes","access":"w"}, {"index":15,"label":"Manage Leave","access":"w"}, {"index":16,"label":"Manage Seminar And Workshops","access":"w"}, {"index":17,"label":"Manage Observations","access":"w"}, {"index":18,"label":"Manage Functions","access":"r"}, {"index":19,"label":"Manage Holidays","access":"r"}, {"index":20,"label":"Manage Task","access":"w"}, {"index":22,"label":"Manage Assignment","access":"w"}, {"index":23,"label":"Manage Complaint","access":"w"}, {"index":24,"label":"Manage Study Material","access":"w"}, {"index":25,"label":"Manage Syllabus","access":"w"}, {"index":26,"label":"Manage Question Paper & Marks","access":"w"},{"index":27,"label":"Generate Result","access":"w"},{"index":28,"label":"Download Result","access":"w"},{"index":29,"label":"Manage Assignment","access":"w"},{"index":30,"label":"Upload User Document","access":"w"},{"index":31,"label":"Manage Inventory Request-Item","access":"w"},{"index":32,"label":"Manage Calendar","access":"w"},{"index":33,"label":"Manage Notice Board","access":"w"},{"index":34,"label":"Upload Study Material","access":"w"},{"index":35,"label":"Manage Fees Payment","access":"w"},{"index":36,"label":"View Payslip","access":"w"},{"index":37,"label":"Manage Event","access":"r"},{"index":38,"label":"Manage Opinion Poll","access":"n"},{"index":39,"label":"Manage Feedback","access":"n"},{"index":40,"label":"Can Issue Book","access":"r"},{"index":41,"label":"Can Review Book","access":"w"},{"index":42,"label":"Can View Confidential User Details","access":"n"},{"index":43,"label":"Manage Class Room","access":"r"},{"index":44,"label":"Pay Fees","access":"w"}]', 0, 0, N'Default', NULL, NULL, NULL, NULL)

INSERT [dbo].[PermissionSet] ([Id], [RoleId], [AccessJson], [BranchId], [CrmBranchId], [Name], [CreatedBy], [UpdatedBy], [CreatedOn], [UpdatedOn]) VALUES (2, 5, N'[{"index":1,"label":"Manage Admission Test","access":"w"}, {"index":2,"label":"Manage Admission Inquiry","access":"w"}, {"index":3,"label":"Manage Staff Application","access":"w"}, {"index":4,"label":"Manage Staff Vacancy","access":"w"}, {"index":5,"label":"Manage Admin And Management User","access":"r"}, {"index":6,"label":"Manage Faculty User","access":"w"}, {"index":7,"label":"Manage Student User","access":"w"}, {"index":8,"label":"Manage Driver User","access":"w"}, {"index":9,"label":"Manage Classes","access":"w"}, {"index":10,"label":"Manage Subjects","access":"w"}, {"index":11,"label":"Manage Attendance","access":"w"}, {"index":12,"label":"Manage Manual Attendance","access":"w"}, {"index":13,"label":"Manage Timing Set","access":"w"},{"index":14,"label":"Manage Timeset Allocation","access":"w"},{"index":15,"label":"Manage Timetable","access":"w"}, {"index":16,"label":"Manage Meetings","access":"w"}, {"index":17,"label":"Manage Mail","access":"w"}, {"index":18,"label":"Manage Exam","access":"w"}, {"index":19,"label":"Manage Marks","access":"w"}, {"index":20,"label":"Manage Ptm","access":"w"}, {"index":21,"label":"Manage Books","access":"w"}, {"index":22,"label":"Manage Sections","access":"w"}, {"index":23,"label":"Manage Notes","access":"w"}, {"index":24,"label":"Manage Leave","access":"w"}, {"index":25,"label":"Manage Seminar And Workshops","access":"w"}, {"index":26,"label":"Manage Observations","access":"w"}, {"index":27,"label":"Manage Functions","access":"w"}, {"index":28,"label":"Manage Holidays","access":"w"}, {"index":29,"label":"Manage Task","access":"w"}, {"index":30,"label":"Manage Agents","access":"w"}, {"index":31,"label":"Manage Buses","access":"w"}, {"index":32,"label":"Manage Assignment","access":"w"}, {"index":33,"label":"Manage Hostel","access":"w"}, {"index":34,"label":"Manage Complaint","access":"w"}, {"index":35,"label":"Manage Study Material","access":"w"}, {"index":36,"label":"Manage Syllabus","access":"w"}, {"index":37,"label":"Manage Grades","access":"w"}, {"index":38,"label":"Manage Fees","access":"w"}, {"index":39,"label":"Manage Question Paper & Marks","access":"w"},{"index":40,"label":"Generate Result","access":"w"},{"index":41,"label":"Download Result","access":"w"},{"index":42,"label":"Manage Assignment","access":"w"},{"index":43,"label":"Manage Visitor Logs","access":"w"},{"index":44,"label":"Manage User Document","access":"w"},{"index":45,"label":"Manage Inventory Store","access":"w"},{"index":46,"label":"Manage Inventory Item","access":"w"},{"index":47,"label":"Manage Inventory Supplier","access":"w"},{"index":48,"label":"Manage Inventory Request-Item","access":"w"},{"index":49,"label":"Manage Inventory Purchase-Order","access":"w"},{"index":50,"label":"Manage Inventory GRN","access":"w"},{"index":51,"label":"Manage Inventory Billing-Invoice","access":"w"},{"index":52,"label":"Manage Calendar","access":"w"},{"index":53,"label":"Manage Notice Board","access":"w"},{"index":54,"label":"Upload Study Material","access":"w"},{"index":55,"label":"Manage Fees Payment","access":"w"},{"index":56,"label":"Manage Inventory Reports","access":"w"},{"index":57,"label":"Manage Addition Deduction","access":"r"},{"index":58,"label":"Run Payroll","access":"n"},{"index":59,"label":"View Payslip","access":"w"},{"index":60,"label":"Manage Daily Expense","access":"w"},{"index":61,"label":"Manage Event","access":"w"},{"index":62,"label":"Manage Opinion Poll","access":"w"},{"index":63,"label":"Generate I-Card","access":"w"},{"index":64,"label":"Generate Certificate","access":"w"},{"index":65,"label":"Manage Feedback","access":"w"},{"index":66,"label":"Can Move Students","access":"w"},{"index":67,"label":"Can Issue Book","access":"w"},{"index":68,"label":"Can Review Book","access":"w"},{"index":69,"label":"Can View Confidential User Details","access":"n"},{"index":70,"label":"Manage Academic Year","access":"w"},{"index":71,"label":"Manage Class Room","access":"w"},{"index":72,"label":"Approve Fees Payment","access":"w"},{"index":73,"label":"Pay Fees","access":"w"},{"index":74,"label":"Manage Query","access":"r"}]', 0, 0, N'Default', NULL, NULL, NULL, NULL)

INSERT [dbo].[PermissionSet] ([Id], [RoleId], [AccessJson], [BranchId], [CrmBranchId], [Name], [CreatedBy], [UpdatedBy], [CreatedOn], [UpdatedOn]) VALUES (1, 4, N'[{"index":1,"label":"Manage Admission Test","access":"w"}, {"index":2,"label":"Manage Admission Inquiry","access":"w"}, {"index":3,"label":"Manage Staff Application","access":"w"}, {"index":4,"label":"Manage Staff Vacancy","access":"w"}, {"index":5,"label":"Manage Admin And Management User","access":"w"}, {"index":6,"label":"Manage Faculty User","access":"w"}, {"index":7,"label":"Manage Student User","access":"w"}, {"index":8,"label":"Manage Driver User","access":"w"}, {"index":9,"label":"Manage Classes","access":"w"}, {"index":10,"label":"Manage Subjects","access":"w"}, {"index":11,"label":"Manage Attendance","access":"w"}, {"index":12,"label":"Manage Manual Attendance","access":"w"}, {"index":13,"label":"Manage Timing Set","access":"w"},{"index":14,"label":"Manage Timeset Allocation","access":"w"},{"index":15,"label":"Manage Timetable","access":"w"}, {"index":16,"label":"Manage Meetings","access":"w"}, {"index":17,"label":"Manage Mail","access":"w"}, {"index":18,"label":"Manage Exam","access":"w"}, {"index":19,"label":"Manage Marks","access":"w"}, {"index":20,"label":"Manage Ptm","access":"w"}, {"index":21,"label":"Manage Books","access":"w"}, {"index":22,"label":"Manage Sections","access":"w"}, {"index":23,"label":"Manage Notes","access":"w"}, {"index":24,"label":"Manage Leave","access":"w"}, {"index":25,"label":"Manage Seminar And Workshops","access":"w"}, {"index":26,"label":"Manage Observations","access":"w"}, {"index":27,"label":"Manage Functions","access":"w"}, {"index":28,"label":"Manage Holidays","access":"w"}, {"index":29,"label":"Manage Task","access":"w"}, {"index":30,"label":"Manage Agents","access":"w"}, {"index":31,"label":"Manage Buses","access":"w"}, {"index":32,"label":"Manage Assignment","access":"w"}, {"index":33,"label":"Manage Hostel","access":"w"}, {"index":34,"label":"Manage Complaint","access":"w"}, {"index":35,"label":"Manage Study Material","access":"w"}, {"index":36,"label":"Manage Syllabus","access":"w"}, {"index":37,"label":"Manage Grades","access":"w"}, {"index":38,"label":"Manage Fees","access":"w"}, {"index":39,"label":"Manage Question Paper & Marks","access":"w"},{"index":40,"label":"Generate Result","access":"w"},{"index":41,"label":"Download Result","access":"w"},{"index":42,"label":"Manage Assignment","access":"w"},{"index":43,"label":"Manage Visitor Logs","access":"w"},{"index":44,"label":"Manage User Document","access":"w"},{"index":45,"label":"Manage Inventory Store","access":"r"},{"index":46,"label":"Manage Inventory Item","access":"r"},{"index":47,"label":"Manage Inventory Supplier","access":"r"},{"index":48,"label":"Manage Inventory Request-Item","access":"r"},{"index":49,"label":"Manage Inventory Purchase-Order","access":"r"},{"index":50,"label":"Manage Inventory GRN","access":"r"},{"index":51,"label":"Manage Inventory Billing-Invoice","access":"r"},{"index":52,"label":"Manage Calendar","access":"w"},{"index":53,"label":"Manage Notice Board","access":"w"},{"index":54,"label":"Upload Study Material","access":"w"},{"index":55,"label":"Approve Fees Payment","access":"w"},{"index":56,"label":"Manage Inventory Reports","access":"w"},{"index":57,"label":"Manage Addition Deduction","access":"w"},{"index":58,"label":"Run Payroll","access":"w"},{"index":59,"label":"View Payslip","access":"w"},{"index":60,"label":"Manage Daily Expense","access":"w"},{"index":61,"label":"Manage Event","access":"w"},{"index":62,"label":"Manage Opinion Poll","access":"w"},{"index":63,"label":"Generate I-Card","access":"w"},{"index":64,"label":"Generate Certificate","access":"w"},{"index":65,"label":"Manage Feedback","access":"w"},{"index":66,"label":"Can Move Students","access":"w"},{"index":67,"label":"Can Issue Book","access":"w"},{"index":68,"label":"Can Review Book","access":"w"},{"index":69,"label":"Can View Confidential User Details","access":"n"},{"index":70,"label":"Manage Academic Year","access":"w"},{"index":71,"label":"Manage Class Room","access":"w"},{"index":72,"label":"Pay Fees","access":"w"},{"index":73,"label":"Manage Setting","access":"w"},{"index":74,"label":"Manage Query","access":"w"}]', 0, 0, N'Default', NULL, NULL, NULL, NULL)

SET IDENTITY_INSERT [dbo].[PermissionSet] OFF

SET IDENTITY_INSERT [dbo].[Plan] ON 

INSERT [dbo].[Plan] ([Id], [Title], [SubTitle], [FeaturesJson], [UserLimit], [Price], [Day], [IsFreePlan], [IsDefault], [IsDeleted], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) VALUES (4, N'Premium', N'Yearly', N'[{"index":1,"module":"Dashboard"},{"index":2,"module":"Section"},{"index":3,"module":"Subject"},{"index":4,"module":"Class"},{"index":5,"module":"Timetable"},{"index":6,"module":"Syllabus"},{"index":7,"module":"StudyMaterial"},{"index":8,"module":"Assignment"},{"index":9,"module":"Grade"},{"index":10,"module":"Exam"},{"index":11,"module":"Result"},{"index":12,"module":"Move Student"},{"index":13,"module":"Principal"},{"index":14,"module":"Admin"},{"index":15,"module":"Faculty"},{"index":16,"module":"Student"},{"index":17,"module":"Agent"},{"index":18,"module":"Driver"},{"index":19,"module":"Manual Attendance"},{"index":20,"module":"Beacon Attendance"},{"index":21,"module":"Leave Management"},{"index":22,"module":"Holiday"},{"index":23,"module":"Function"},{"index":24,"module":"Seminar & Workshop"},{"index":25,"module":"Observation"},{"index":26,"module":"PTM"},{"index":27,"module":"Co-Curricular Activity"},{"index":28,"module":"Certificate Generation"},{"index":29,"module":"Library Management"},{"index":30,"module":"Email"},{"index":31,"module":"Task Management"},{"index":32,"module":"Payroll"},{"index":33,"module":"Inventory Management"},{"index":34,"module":"Id Cards"},{"index":35,"module":"Notes"},{"index":36,"module":"Complaints"},{"index":37,"module":"Fees"},{"index":38,"module":"Meetings"},{"index":39,"module":"Hostel"},{"index":40,"module":"Notice Board"},{"index":41,"module":"Daily Expenses"},{"index":42,"module":"Visitor Logs"},{"index":43,"module":"Opinion Poll"},{"index":44,"module":"Feedback "}]', NULL, NULL, 365, 0, 1, 0, NULL, NULL, NULL, NULL)

INSERT [dbo].[Plan] ([Id], [Title], [SubTitle], [FeaturesJson], [UserLimit], [Price], [Day], [IsFreePlan], [IsDefault], [IsDeleted], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) VALUES (3, N'Pro', N'Yearly', N'[{"index":1,"module":"Dashboard"},{"index":2,"module":"Section"},{"index":3,"module":"Subject"},{"index":4,"module":"Class"},{"index":5,"module":"Timetable"},{"index":6,"module":"Syllabus"},{"index":7,"module":"StudyMaterial"},{"index":8,"module":"Assignment"},{"index":9,"module":"Grade"},{"index":10,"module":"Exam"},{"index":11,"module":"Result"},{"index":12,"module":"Move Student"},{"index":13,"module":"Principal"},{"index":14,"module":"Admin"},{"index":15,"module":"Faculty"},{"index":16,"module":"Student"},{"index":17,"module":"Agent"},{"index":18,"module":"Driver"},{"index":19,"module":"Manual Attendance"},{"index":20,"module":"Beacon Attendance"},{"index":21,"module":"Leave Management"},{"index":22,"module":"Holiday"},{"index":23,"module":"Library Management"},{"index":24,"module":"Email"},{"index":25,"module":"Task Management"},{"index":26,"module":"Id Cards"},{"index":27,"module":"Fees"},{"index":28,"module":"Meetings"}]', NULL, NULL, 365, 0, 1, 0, NULL, NULL, NULL, NULL)

INSERT [dbo].[Plan] ([Id], [Title], [SubTitle], [FeaturesJson], [UserLimit], [Price], [Day], [IsFreePlan], [IsDefault], [IsDeleted], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) VALUES (2, N'Basic', N'Yearly', N'[{"index":1,"module":"Dashboard"},{"index":2,"module":"Section"},{"index":3,"module":"Subject"},{"index":4,"module":"Class"},{"index":5,"module":"Timetable"},{"index":6,"module":"Syllabus"},{"index":7,"module":"Grade"},{"index":8,"module":"Exam"},{"index":9,"module":"Result"},{"index":10,"module":"Move Student"},{"index":11,"module":"Principal"},{"index":12,"module":"Admin"},{"index":13,"module":"Faculty"},{"index":14,"module":"Student"},{"index":15,"module":"Manual Attendance"}]', NULL, NULL, 365, 0, 1, 0, NULL, NULL, NULL, NULL)

INSERT [dbo].[Plan] ([Id], [Title], [SubTitle], [FeaturesJson], [UserLimit], [Price], [Day], [IsFreePlan], [IsDefault], [IsDeleted], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) VALUES (1, N'Free Trial', N'For 45 Days', N'[]', 500, NULL, 45, 1, 1, 0, NULL, NULL, NULL, NULL)

SET IDENTITY_INSERT [dbo].[Plan] OFF

SET IDENTITY_INSERT [dbo].[PlanPrice] ON 

INSERT [dbo].[PlanPrice] ([Id], [PlanId], [UserLimit], [Price]) VALUES (9, 4, 2000, 125000)

INSERT [dbo].[PlanPrice] ([Id], [PlanId], [UserLimit], [Price]) VALUES (8, 4, 1000, 95000)

INSERT [dbo].[PlanPrice] ([Id], [PlanId], [UserLimit], [Price]) VALUES (7, 4, 500, 75000)

INSERT [dbo].[PlanPrice] ([Id], [PlanId], [UserLimit], [Price]) VALUES (6, 3, 2000, 100000)

INSERT [dbo].[PlanPrice] ([Id], [PlanId], [UserLimit], [Price]) VALUES (5, 3, 1000, 70000)

INSERT [dbo].[PlanPrice] ([Id], [PlanId], [UserLimit], [Price]) VALUES (4, 3, 500, 45000)

INSERT [dbo].[PlanPrice] ([Id], [PlanId], [UserLimit], [Price]) VALUES (3, 2, 2000, 75000)

INSERT [dbo].[PlanPrice] ([Id], [PlanId], [UserLimit], [Price]) VALUES (2, 2, 1000, 40000)

INSERT [dbo].[PlanPrice] ([Id], [PlanId], [UserLimit], [Price]) VALUES (1, 2, 500, 25000)

SET IDENTITY_INSERT [dbo].[PlanPrice] OFF

SET IDENTITY_INSERT [dbo].[ReferenceData] ON 

INSERT [dbo].[ReferenceData] ([Id], [EntityType], [EntityValue], [EntityPreference]) VALUES (9, N'complaintStatus', N'Decline', NULL)

INSERT [dbo].[ReferenceData] ([Id], [EntityType], [EntityValue], [EntityPreference]) VALUES (8, N'complaintStatus', N'Close', NULL)

INSERT [dbo].[ReferenceData] ([Id], [EntityType], [EntityValue], [EntityPreference]) VALUES (7, N'complaintStatus', N'InObservation', NULL)

INSERT [dbo].[ReferenceData] ([Id], [EntityType], [EntityValue], [EntityPreference]) VALUES (6, N'complaintStatus', N'Accept', NULL)

INSERT [dbo].[ReferenceData] ([Id], [EntityType], [EntityValue], [EntityPreference]) VALUES (5, N'taskStatus', N'Close', NULL)

INSERT [dbo].[ReferenceData] ([Id], [EntityType], [EntityValue], [EntityPreference]) VALUES (4, N'taskStatus', N'Rejected', NULL)

INSERT [dbo].[ReferenceData] ([Id], [EntityType], [EntityValue], [EntityPreference]) VALUES (3, N'taskStatus', N'OnHold', NULL)

INSERT [dbo].[ReferenceData] ([Id], [EntityType], [EntityValue], [EntityPreference]) VALUES (2, N'taskStatus', N'InProgress', NULL)

INSERT [dbo].[ReferenceData] ([Id], [EntityType], [EntityValue], [EntityPreference]) VALUES (1, N'taskStatus', N'Open', NULL)

SET IDENTITY_INSERT [dbo].[ReferenceData] OFF

SET IDENTITY_INSERT [dbo].[Setting] ON 

INSERT [dbo].[Setting] ([Id], [EntityName], [EntityValue], [BranchId]) VALUES (1, N'AssessmentExamPercentage', N'40', NULL)

INSERT [dbo].[Setting] ([Id], [EntityName], [EntityValue], [BranchId]) VALUES (2, N'AssessmentAssignmentPercentage', N'20', NULL)

INSERT [dbo].[Setting] ([Id], [EntityName], [EntityValue], [BranchId]) VALUES (3, N'AssessmentAttendancePercentage', N'40', NULL)

INSERT [dbo].[Setting] ([Id], [EntityName], [EntityValue], [BranchId]) VALUES (4, N'AttendanceType', N'Day', NULL)

SET IDENTITY_INSERT [dbo].[Setting] OFF

SET IDENTITY_INSERT [dbo].[User] ON 

INSERT [dbo].[User] ([Id], [UserProfileId], [UserRoleId], [PermissionSetId], [FirstName], [LastName], [Username], [Password], [VerificationCode], [IsAgreeToTerms], [Status], [ModuleTourJson], [BranchId], [CrmBranchId], [IsDeleted], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) VALUES (1, 1, 1, NULL, N'Super', N'Admin', N'admin@bml.com', N'$2b$10$qVzPj7d94WH/k/.w4gcOyec6K1Qp7Jmsj/pn1iOHn7ReLlhfiCa9G', NULL, 0, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL)

SET IDENTITY_INSERT [dbo].[User] OFF

SET IDENTITY_INSERT [dbo].[UserProfile] ON 

INSERT [dbo].[UserProfile] ([Id], [UserRoleId], [FirstName], [LastName], [MiddleName], [NamePrefix], [Gender], [Email], [ContactNumber], [AdharcardNumber], [AddressLine1], [AddressLine2], [City], [State], [Country], [PinCode], [BloodGroup], [BirthMark], [JoiningDate], [BirthDate], [UserProfileImage], [About], [Achievements], [BaseSalary], [BranchId], [CrmBranchId], [IsDeleted], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) VALUES (1, 1, N'Super', N'Admin', NULL, NULL, NULL, N'admin@bml.com', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL)

SET IDENTITY_INSERT [dbo].[UserProfile] OFF

SET IDENTITY_INSERT [dbo].[WorkFlowEntity] ON 

INSERT [dbo].[WorkFlowEntity] ([Id], [Name]) VALUES (1, N'Assignment')

INSERT [dbo].[WorkFlowEntity] ([Id], [Name]) VALUES (2, N'Attendance')

INSERT [dbo].[WorkFlowEntity] ([Id], [Name]) VALUES (3, N'Exam')

INSERT [dbo].[WorkFlowEntity] ([Id], [Name]) VALUES (4, N'ExamMark')

INSERT [dbo].[WorkFlowEntity] ([Id], [Name]) VALUES (5, N'ClientQuery')

INSERT [dbo].[WorkFlowEntity] ([Id], [Name]) VALUES (6, N'Complaint')

INSERT [dbo].[WorkFlowEntity] ([Id], [Name]) VALUES (7, N'Task')

SET IDENTITY_INSERT [dbo].[WorkFlowEntity] OFF

SET IDENTITY_INSERT [dbo].[WorkFlowEntityStatusMapping] ON 

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (2, 1, 1)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (3, 1, 2)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (4, 1, 3)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (5, 1, 4)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (6, 2, 5)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (7, 2, 6)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (8, 3, 7)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (9, 3, 8)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (10, 3, 9)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (11, 4, 10)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (12, 4, 11)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (13, 5, 12)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (14, 5, 13)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (15, 5, 14)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (16, 6, 12)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (17, 6, 13)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (18, 6, 14)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (19, 7, 15)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (20, 7, 16)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (21, 7, 17)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (22, 7, 18)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (23, 7, 9)

SET IDENTITY_INSERT [dbo].[WorkFlowEntityStatusMapping] OFF

SET IDENTITY_INSERT [dbo].[WorkFlowStatus] ON 

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (1, N'Submitted')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (2, N'Not Submitted')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (3, N'Improper')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (4, N'Incomplete')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (5, N'Present')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (6, N'Absent')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (7, N'Draft')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (8, N'Live')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (9, N'Cancelled')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (10, N'Not Attempted')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (11, N'Attempted')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (12, N'Pending')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (13, N'In Progress')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (14, N'Resolved')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (15, N'Done')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (16, N'To Do')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (17, N'On Hold')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (18, N'Duplicate')

SET IDENTITY_INSERT [dbo].[WorkFlowStatus] OFF

ALTER TABLE [dbo].[AcademicYear] ADD  DEFAULT ((0)) FOR [IsDefault]

ALTER TABLE [dbo].[AcademicYear] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[AdditionDeduction] ADD  DEFAULT ((1)) FOR [CanChangeAmount]

ALTER TABLE [dbo].[Admin] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Agent] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[AgentCategory] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[ApplicationForm] ADD  DEFAULT ((0)) FOR [IsPaid]

ALTER TABLE [dbo].[ApplicationForm] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Assignment] ADD  DEFAULT ((0)) FOR [Visibility]

ALTER TABLE [dbo].[Assignment] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[AssignmentSubmission] ADD  DEFAULT ((0)) FOR [IsOverwritten]

ALTER TABLE [dbo].[AssignmentType] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[AttendanceUserStatusMapping] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[BeaconGateway] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Book] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[BookAuthor] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[BookCategory] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[BookPublication] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[BookReview] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[BookTransaction] ADD  DEFAULT ((0)) FOR [IsReturned]

ALTER TABLE [dbo].[BookTransaction] ADD  DEFAULT ((0)) FOR [IsReviewed]

ALTER TABLE [dbo].[BookTransaction] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Branch] ADD  DEFAULT ((0)) FOR [IsDefault]

ALTER TABLE [dbo].[Branch] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Calendar] ADD  DEFAULT ((0)) FOR [IsAllDay]

ALTER TABLE [dbo].[Class] ADD  DEFAULT ((0)) FOR [IsMultiSection]

ALTER TABLE [dbo].[Class] ADD  DEFAULT ((0)) FOR [IsDayWiseAttendance]

ALTER TABLE [dbo].[Class] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[ClassRoom] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[ClientQuery] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Complaint] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[ComplaintComment] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[CrmBranch] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[CrmCounsellor] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[DepartmentalWork] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Discount] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Driver] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[EmailDetails] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Event] ADD  DEFAULT ((1)) FOR [IsForAllUser]

ALTER TABLE [dbo].[Exam] ADD  DEFAULT ((0)) FOR [IsOnline]

ALTER TABLE [dbo].[Exam] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[ExamMark] ADD  DEFAULT ((0)) FOR [IsRevealed]

ALTER TABLE [dbo].[ExamMark] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[ExamType] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Faculty] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Feedback] ADD  DEFAULT ((0)) FOR [CanGiveMultiple]

ALTER TABLE [dbo].[Feedback] ADD  DEFAULT ((1)) FOR [IsForAllUser]

ALTER TABLE [dbo].[Fees] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[FeesType] ADD  DEFAULT ((0)) FOR [IsFullPayment]

ALTER TABLE [dbo].[FeesType] ADD  DEFAULT ((0)) FOR [IsRegPayment]

ALTER TABLE [dbo].[FeesType] ADD  DEFAULT ((0)) FOR [IsPartPayment]

ALTER TABLE [dbo].[FeesType] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Institute] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventoryBillingInvoice] ADD  DEFAULT ((0)) FOR [Total]

ALTER TABLE [dbo].[InventoryBillingInvoice] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventoryGRN] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventoryItem] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventoryItemCategory] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventoryItemRequest] ADD  DEFAULT ((0)) FOR [IsPOGenerated]

ALTER TABLE [dbo].[InventoryItemRequest] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventoryPO] ADD  DEFAULT ((0)) FOR [IsGRNGenerated]

ALTER TABLE [dbo].[InventoryPO] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventoryStore] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventoryStoreCategory] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventoryStoreType] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventorySupplier] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[InventorySupplierType] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Meeting] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[NotificationConfiguration] ADD  DEFAULT ((0)) FOR [IsSystem]

ALTER TABLE [dbo].[NotificationConfiguration] ADD  DEFAULT ((0)) FOR [IsEmail]

ALTER TABLE [dbo].[NotificationConfiguration] ADD  DEFAULT ((0)) FOR [IsWhatsApp]

ALTER TABLE [dbo].[OpinionPoll] ADD  DEFAULT ((1)) FOR [IsForAllUser]

ALTER TABLE [dbo].[Payslip] ADD  DEFAULT ((0)) FOR [IsGenerated]

ALTER TABLE [dbo].[PermissionSet] ADD  DEFAULT ((0)) FOR [BranchId]

ALTER TABLE [dbo].[PermissionSet] ADD  DEFAULT ('Default') FOR [Name]

ALTER TABLE [dbo].[Plan] ADD  DEFAULT ((0)) FOR [IsFreePlan]

ALTER TABLE [dbo].[Plan] ADD  DEFAULT ((0)) FOR [IsDefault]

ALTER TABLE [dbo].[Plan] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[PlanPurchaseHistory] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Principal] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Qualification] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Section] ADD  DEFAULT ((0)) FOR [IsDefault]

ALTER TABLE [dbo].[Section] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Student] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[StudyMaterial] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Subject] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Syllabus] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[Task] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[TaskType] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[TimingSet] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[TimingSlot] ADD  DEFAULT ((0)) FOR [IsBreak]

ALTER TABLE [dbo].[TimingSlot] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[User] ADD  DEFAULT ((0)) FOR [IsAgreeToTerms]

ALTER TABLE [dbo].[User] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[UserDocument] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[UserDocumentType] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[UserProfile] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[AdditionDeduction]  WITH CHECK ADD  CONSTRAINT [FK_AdditionDeduction_AdditionDeductionSet_AdditionDeductionSetId] FOREIGN KEY([AdditionDeductionSetId])
REFERENCES [dbo].[AdditionDeductionSet] ([Id])

ALTER TABLE [dbo].[AdditionDeduction] CHECK CONSTRAINT [FK_AdditionDeduction_AdditionDeductionSet_AdditionDeductionSetId]

ALTER TABLE [dbo].[AdditionDeduction]  WITH CHECK ADD  CONSTRAINT [FK_AdditionDeduction_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AdditionDeduction] CHECK CONSTRAINT [FK_AdditionDeduction_User_CreatedBy]

ALTER TABLE [dbo].[AdditionDeduction]  WITH CHECK ADD  CONSTRAINT [FK_AdditionDeduction_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AdditionDeduction] CHECK CONSTRAINT [FK_AdditionDeduction_User_UpdatedBy]

ALTER TABLE [dbo].[AdditionDeductionSet]  WITH CHECK ADD  CONSTRAINT [FK_AdditionDeductionSet_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[AdditionDeductionSet] CHECK CONSTRAINT [FK_AdditionDeductionSet_Branch_BranchId]

ALTER TABLE [dbo].[AdditionDeductionSet]  WITH CHECK ADD  CONSTRAINT [FK_AdditionDeductionSet_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AdditionDeductionSet] CHECK CONSTRAINT [FK_AdditionDeductionSet_User_CreatedBy]

ALTER TABLE [dbo].[AdditionDeductionSet]  WITH CHECK ADD  CONSTRAINT [FK_AdditionDeductionSet_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AdditionDeductionSet] CHECK CONSTRAINT [FK_AdditionDeductionSet_User_UpdatedBy]

ALTER TABLE [dbo].[Admin]  WITH CHECK ADD  CONSTRAINT [FK_Admin_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Admin] CHECK CONSTRAINT [FK_Admin_Branch_BranchId]

ALTER TABLE [dbo].[Admin]  WITH CHECK ADD  CONSTRAINT [FK_Admin_DepartmentalWork_DepartmentalWorkId] FOREIGN KEY([DepartmentalWorkId])
REFERENCES [dbo].[DepartmentalWork] ([Id])

ALTER TABLE [dbo].[Admin] CHECK CONSTRAINT [FK_Admin_DepartmentalWork_DepartmentalWorkId]

ALTER TABLE [dbo].[Admin]  WITH CHECK ADD  CONSTRAINT [FK_Admin_Qualification_QualificationId] FOREIGN KEY([QualificationId])
REFERENCES [dbo].[Qualification] ([Id])

ALTER TABLE [dbo].[Admin] CHECK CONSTRAINT [FK_Admin_Qualification_QualificationId]

ALTER TABLE [dbo].[Admin]  WITH CHECK ADD  CONSTRAINT [FK_Admin_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Admin] CHECK CONSTRAINT [FK_Admin_User_UserId]

ALTER TABLE [dbo].[Admin]  WITH CHECK ADD  CONSTRAINT [FK_Admin_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[Admin] CHECK CONSTRAINT [FK_Admin_UserProfile_UserProfileId]

ALTER TABLE [dbo].[Agent]  WITH CHECK ADD FOREIGN KEY([AgentCategoryId])
REFERENCES [dbo].[AgentCategory] ([Id])

ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD  CONSTRAINT [FK_Assignment_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[Assignment] CHECK CONSTRAINT [FK_Assignment_AcademicYear_AcademicYearId]

ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD  CONSTRAINT [FK_Assignment_AssignmentType_CategoryId] FOREIGN KEY([CategoryId])
REFERENCES [dbo].[AssignmentType] ([Id])

ALTER TABLE [dbo].[Assignment] CHECK CONSTRAINT [FK_Assignment_AssignmentType_CategoryId]

ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD  CONSTRAINT [FK_Assignment_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Assignment] CHECK CONSTRAINT [FK_Assignment_Branch_BranchId]

ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD  CONSTRAINT [FK_Assignment_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[Assignment] CHECK CONSTRAINT [FK_Assignment_Class_ClassId]

ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD  CONSTRAINT [FK_Assignment_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[Assignment] CHECK CONSTRAINT [FK_Assignment_Subject_SubjectId]

ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD  CONSTRAINT [FK_Assignment_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Assignment] CHECK CONSTRAINT [FK_Assignment_User_CreatedBy]

ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD  CONSTRAINT [FK_Assignment_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Assignment] CHECK CONSTRAINT [FK_Assignment_User_UpdatedBy]

ALTER TABLE [dbo].[AssignmentSubmission]  WITH CHECK ADD  CONSTRAINT [FK_AssignmenSubmittedt_Assignment_AssignmentId] FOREIGN KEY([AssignmentId])
REFERENCES [dbo].[Assignment] ([Id])

ALTER TABLE [dbo].[AssignmentSubmission] CHECK CONSTRAINT [FK_AssignmenSubmittedt_Assignment_AssignmentId]

ALTER TABLE [dbo].[AssignmentSubmission]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentSubmission_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[AssignmentSubmission] CHECK CONSTRAINT [FK_AssignmentSubmission_Branch_BranchId]

ALTER TABLE [dbo].[AssignmentSubmission]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentSubmission_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[AssignmentSubmission] CHECK CONSTRAINT [FK_AssignmentSubmission_StudentAcademicYearMapping_StudentAcademicYearMappingId]

ALTER TABLE [dbo].[AssignmentType]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentType_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[AssignmentType] CHECK CONSTRAINT [FK_AssignmentType_Branch_BranchId]

ALTER TABLE [dbo].[AssignmentType]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AssignmentType] CHECK CONSTRAINT [FK_AssignmentType_User_CreatedBy]

ALTER TABLE [dbo].[AssignmentType]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AssignmentType] CHECK CONSTRAINT [FK_AssignmentType_User_UpdatedBy]

ALTER TABLE [dbo].[Attendance]  WITH CHECK ADD  CONSTRAINT [FK_Attendance_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[Attendance] CHECK CONSTRAINT [FK_Attendance_Class_ClassId]

ALTER TABLE [dbo].[Attendance]  WITH CHECK ADD  CONSTRAINT [FK_Attendance_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[Attendance] CHECK CONSTRAINT [FK_Attendance_Section_SectionId]

ALTER TABLE [dbo].[Attendance]  WITH CHECK ADD  CONSTRAINT [FK_Attendance_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[Attendance] CHECK CONSTRAINT [FK_Attendance_Subject_SubjectId]

ALTER TABLE [dbo].[AttendanceUserStatusMapping]  WITH CHECK ADD  CONSTRAINT [FK_AttendanceUserStatusMapping_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[AttendanceUserStatusMapping] CHECK CONSTRAINT [FK_AttendanceUserStatusMapping_AcademicYear_AcademicYearId]

ALTER TABLE [dbo].[AttendanceUserStatusMapping]  WITH CHECK ADD  CONSTRAINT [FK_AttendanceUserStatusMapping_Attendance_AttendanceId] FOREIGN KEY([AttendanceId])
REFERENCES [dbo].[Attendance] ([Id])

ALTER TABLE [dbo].[AttendanceUserStatusMapping] CHECK CONSTRAINT [FK_AttendanceUserStatusMapping_Attendance_AttendanceId]

ALTER TABLE [dbo].[AttendanceUserStatusMapping]  WITH CHECK ADD  CONSTRAINT [FK_AttendanceUserStatusMapping_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[AttendanceUserStatusMapping] CHECK CONSTRAINT [FK_AttendanceUserStatusMapping_Branch_BranchId]

ALTER TABLE [dbo].[AttendanceUserStatusMapping]  WITH CHECK ADD  CONSTRAINT [FK_AttendanceUserStatusMapping_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AttendanceUserStatusMapping] CHECK CONSTRAINT [FK_AttendanceUserStatusMapping_User_CreatedBy]

ALTER TABLE [dbo].[AttendanceUserStatusMapping]  WITH CHECK ADD  CONSTRAINT [FK_AttendanceUserStatusMapping_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AttendanceUserStatusMapping] CHECK CONSTRAINT [FK_AttendanceUserStatusMapping_User_UpdatedBy]

ALTER TABLE [dbo].[AttendanceUserStatusMapping]  WITH CHECK ADD  CONSTRAINT [FK_AttendanceUserStatusMapping_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AttendanceUserStatusMapping] CHECK CONSTRAINT [FK_AttendanceUserStatusMapping_User_UserId]

ALTER TABLE [dbo].[BeaconGateway]  WITH CHECK ADD  CONSTRAINT [FK_BeaconGateway_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BeaconGateway] CHECK CONSTRAINT [FK_BeaconGateway_Branch_BranchId]

ALTER TABLE [dbo].[BeaconGateway]  WITH CHECK ADD  CONSTRAINT [FK_BeaconGateway_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BeaconGateway] CHECK CONSTRAINT [FK_BeaconGateway_User_CreatedBy]

ALTER TABLE [dbo].[BeaconGateway]  WITH CHECK ADD  CONSTRAINT [FK_BeaconGateway_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BeaconGateway] CHECK CONSTRAINT [FK_BeaconGateway_User_UpdatedBy]

ALTER TABLE [dbo].[BeaconHistoricalData]  WITH CHECK ADD  CONSTRAINT [FK_BeaconHistoricalData_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BeaconHistoricalData] CHECK CONSTRAINT [FK_BeaconHistoricalData_Branch_BranchId]

ALTER TABLE [dbo].[BeaconHistoricalData]  WITH CHECK ADD  CONSTRAINT [FK_BeaconHistoricalData_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BeaconHistoricalData] CHECK CONSTRAINT [FK_BeaconHistoricalData_User_UserId]

ALTER TABLE [dbo].[Book]  WITH CHECK ADD  CONSTRAINT [FK_Book_BookAuthor_AuthorId] FOREIGN KEY([AuthorId])
REFERENCES [dbo].[BookAuthor] ([Id])

ALTER TABLE [dbo].[Book] CHECK CONSTRAINT [FK_Book_BookAuthor_AuthorId]

ALTER TABLE [dbo].[Book]  WITH CHECK ADD  CONSTRAINT [FK_Book_BookCategory_CategoryId] FOREIGN KEY([CategoryId])
REFERENCES [dbo].[BookCategory] ([Id])

ALTER TABLE [dbo].[Book] CHECK CONSTRAINT [FK_Book_BookCategory_CategoryId]

ALTER TABLE [dbo].[Book]  WITH CHECK ADD  CONSTRAINT [FK_Book_BookPublication_PublicationId] FOREIGN KEY([PublicationId])
REFERENCES [dbo].[BookPublication] ([Id])

ALTER TABLE [dbo].[Book] CHECK CONSTRAINT [FK_Book_BookPublication_PublicationId]

ALTER TABLE [dbo].[Book]  WITH CHECK ADD  CONSTRAINT [FK_Book_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Book] CHECK CONSTRAINT [FK_Book_Branch_BranchId]

ALTER TABLE [dbo].[Book]  WITH CHECK ADD  CONSTRAINT [FK_Book_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Book] CHECK CONSTRAINT [FK_Book_User_CreatedBy]

ALTER TABLE [dbo].[Book]  WITH CHECK ADD  CONSTRAINT [FK_Book_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Book] CHECK CONSTRAINT [FK_Book_User_UpdatedBy]

ALTER TABLE [dbo].[Book]  WITH CHECK ADD  CONSTRAINT [FK_Book_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Book] CHECK CONSTRAINT [FK_Book_User_UserId]

ALTER TABLE [dbo].[BookAuthor]  WITH CHECK ADD  CONSTRAINT [FK_BookAuthor_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BookAuthor] CHECK CONSTRAINT [FK_BookAuthor_Branch_BranchId]

ALTER TABLE [dbo].[BookAuthor]  WITH CHECK ADD  CONSTRAINT [FK_BookAuthor_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookAuthor] CHECK CONSTRAINT [FK_BookAuthor_User_CreatedBy]

ALTER TABLE [dbo].[BookAuthor]  WITH CHECK ADD  CONSTRAINT [FK_BookAuthor_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookAuthor] CHECK CONSTRAINT [FK_BookAuthor_User_UpdatedBy]

ALTER TABLE [dbo].[BookCategory]  WITH CHECK ADD  CONSTRAINT [FK_BookCategory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BookCategory] CHECK CONSTRAINT [FK_BookCategory_Branch_BranchId]

ALTER TABLE [dbo].[BookCategory]  WITH CHECK ADD  CONSTRAINT [FK_BookCategory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookCategory] CHECK CONSTRAINT [FK_BookCategory_User_CreatedBy]

ALTER TABLE [dbo].[BookCategory]  WITH CHECK ADD  CONSTRAINT [FK_BookCategory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookCategory] CHECK CONSTRAINT [FK_BookCategory_User_UpdatedBy]

ALTER TABLE [dbo].[BookPublication]  WITH CHECK ADD  CONSTRAINT [FK_BookPublication_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BookPublication] CHECK CONSTRAINT [FK_BookPublication_Branch_BranchId]

ALTER TABLE [dbo].[BookPublication]  WITH CHECK ADD  CONSTRAINT [FK_BookPublication_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookPublication] CHECK CONSTRAINT [FK_BookPublication_User_CreatedBy]

ALTER TABLE [dbo].[BookPublication]  WITH CHECK ADD  CONSTRAINT [FK_BookPublication_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookPublication] CHECK CONSTRAINT [FK_BookPublication_User_UpdatedBy]

ALTER TABLE [dbo].[BookReview]  WITH CHECK ADD  CONSTRAINT [FK_BookReview_Book_BookId] FOREIGN KEY([BookId])
REFERENCES [dbo].[Book] ([Id])

ALTER TABLE [dbo].[BookReview] CHECK CONSTRAINT [FK_BookReview_Book_BookId]

ALTER TABLE [dbo].[BookReview]  WITH CHECK ADD  CONSTRAINT [FK_BookReview_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BookReview] CHECK CONSTRAINT [FK_BookReview_Branch_BranchId]

ALTER TABLE [dbo].[BookReview]  WITH CHECK ADD  CONSTRAINT [FK_BookReview_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookReview] CHECK CONSTRAINT [FK_BookReview_User_CreatedBy]

ALTER TABLE [dbo].[BookReview]  WITH CHECK ADD  CONSTRAINT [FK_BookReview_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookReview] CHECK CONSTRAINT [FK_BookReview_User_UpdatedBy]

ALTER TABLE [dbo].[BookReview]  WITH CHECK ADD  CONSTRAINT [FK_BookReview_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookReview] CHECK CONSTRAINT [FK_BookReview_User_UserId]

ALTER TABLE [dbo].[BookTransaction]  WITH CHECK ADD  CONSTRAINT [FK_BookTransaction_Book_BookId] FOREIGN KEY([BookId])
REFERENCES [dbo].[Book] ([Id])

ALTER TABLE [dbo].[BookTransaction] CHECK CONSTRAINT [FK_BookTransaction_Book_BookId]

ALTER TABLE [dbo].[BookTransaction]  WITH CHECK ADD  CONSTRAINT [FK_BookTransaction_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BookTransaction] CHECK CONSTRAINT [FK_BookTransaction_Branch_BranchId]

ALTER TABLE [dbo].[BookTransaction]  WITH CHECK ADD  CONSTRAINT [FK_BookTransaction_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookTransaction] CHECK CONSTRAINT [FK_BookTransaction_User_CreatedBy]

ALTER TABLE [dbo].[BookTransaction]  WITH CHECK ADD  CONSTRAINT [FK_BookTransaction_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookTransaction] CHECK CONSTRAINT [FK_BookTransaction_User_UpdatedBy]

ALTER TABLE [dbo].[BookTransaction]  WITH CHECK ADD  CONSTRAINT [FK_BookTransaction_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookTransaction] CHECK CONSTRAINT [FK_BookTransaction_User_UserId]

ALTER TABLE [dbo].[Branch]  WITH CHECK ADD  CONSTRAINT [FK_Branch_Institute_InstituteId] FOREIGN KEY([InstituteId])
REFERENCES [dbo].[Institute] ([Id])

ALTER TABLE [dbo].[Branch] CHECK CONSTRAINT [FK_Branch_Institute_InstituteId]

ALTER TABLE [dbo].[Branch]  WITH CHECK ADD  CONSTRAINT [FK_Branch_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Branch] CHECK CONSTRAINT [FK_Branch_User_UserId]

ALTER TABLE [dbo].[Branch]  WITH CHECK ADD  CONSTRAINT [FK_Branch_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[Branch] CHECK CONSTRAINT [FK_Branch_UserProfile_UserProfileId]

ALTER TABLE [dbo].[Calendar]  WITH CHECK ADD FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Calendar]  WITH CHECK ADD FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Calendar]  WITH CHECK ADD FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Calendar]  WITH CHECK ADD FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[CertificateHistory]  WITH CHECK ADD  CONSTRAINT [FK_CertificateHistory_Event_EventId] FOREIGN KEY([EventId])
REFERENCES [dbo].[Event] ([Id])

ALTER TABLE [dbo].[CertificateHistory] CHECK CONSTRAINT [FK_CertificateHistory_Event_EventId]

ALTER TABLE [dbo].[CertificateHistory]  WITH CHECK ADD  CONSTRAINT [FK_CertificateHistory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[CertificateHistory] CHECK CONSTRAINT [FK_CertificateHistory_User_CreatedBy]

ALTER TABLE [dbo].[Class]  WITH CHECK ADD  CONSTRAINT [FK_Class_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Class] CHECK CONSTRAINT [FK_Class_Branch_BranchId]

ALTER TABLE [dbo].[ClassRoom]  WITH CHECK ADD  CONSTRAINT [FK_ClassRoom_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ClassRoom] CHECK CONSTRAINT [FK_ClassRoom_Branch_BranchId]

ALTER TABLE [dbo].[ClassRoom]  WITH CHECK ADD  CONSTRAINT [FK_ClassRoom_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ClassRoom] CHECK CONSTRAINT [FK_ClassRoom_User_CreatedBy]

ALTER TABLE [dbo].[ClassRoom]  WITH CHECK ADD  CONSTRAINT [FK_ClassRoom_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ClassRoom] CHECK CONSTRAINT [FK_ClassRoom_User_UpdatedBy]

ALTER TABLE [dbo].[ClassSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_ClassSectionMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[ClassSectionMapping] CHECK CONSTRAINT [FK_ClassSectionMapping_Class_ClassId]

ALTER TABLE [dbo].[ClassSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_ClassSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[ClassSectionMapping] CHECK CONSTRAINT [FK_ClassSectionMapping_Section_SectionId]

ALTER TABLE [dbo].[ClassSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_ClassSubjectMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[ClassSubjectMapping] CHECK CONSTRAINT [FK_ClassSubjectMapping_Class_ClassId]

ALTER TABLE [dbo].[ClassSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_ClassSubjectMapping_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[ClassSubjectMapping] CHECK CONSTRAINT [FK_ClassSubjectMapping_Subject_SubjectId]

ALTER TABLE [dbo].[ClientQuery]  WITH CHECK ADD  CONSTRAINT [FK_ClientQuery_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ClientQuery] CHECK CONSTRAINT [FK_ClientQuery_Branch_BranchId]

ALTER TABLE [dbo].[ClientQuery]  WITH CHECK ADD  CONSTRAINT [FK_ClientQuery_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ClientQuery] CHECK CONSTRAINT [FK_ClientQuery_User_CreatedBy]

ALTER TABLE [dbo].[ClientQuery]  WITH CHECK ADD  CONSTRAINT [FK_ClientQuery_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ClientQuery] CHECK CONSTRAINT [FK_ClientQuery_User_UpdatedBy]

ALTER TABLE [dbo].[ClientQuery]  WITH CHECK ADD  CONSTRAINT [FK_ClientQuery_WorkFlowStatus_WorkFlowStatusId] FOREIGN KEY([WorkFlowStatusId])
REFERENCES [dbo].[WorkFlowStatus] ([Id])

ALTER TABLE [dbo].[ClientQuery] CHECK CONSTRAINT [FK_ClientQuery_WorkFlowStatus_WorkFlowStatusId]

ALTER TABLE [dbo].[Complaint]  WITH CHECK ADD  CONSTRAINT [FK_Complaint_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Complaint] CHECK CONSTRAINT [FK_Complaint_Branch_BranchId]

ALTER TABLE [dbo].[Complaint]  WITH CHECK ADD  CONSTRAINT [FK_Complaint_User_ComplaintAgainstUserId] FOREIGN KEY([ComplaintAgainstUserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Complaint] CHECK CONSTRAINT [FK_Complaint_User_ComplaintAgainstUserId]

ALTER TABLE [dbo].[Complaint]  WITH CHECK ADD  CONSTRAINT [FK_Complaint_User_ComplaintByUserId] FOREIGN KEY([ComplaintByUserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Complaint] CHECK CONSTRAINT [FK_Complaint_User_ComplaintByUserId]

ALTER TABLE [dbo].[Complaint]  WITH CHECK ADD  CONSTRAINT [FK_Complaint_User_ComplaintToUserId] FOREIGN KEY([ComplaintToUserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Complaint] CHECK CONSTRAINT [FK_Complaint_User_ComplaintToUserId]

ALTER TABLE [dbo].[Complaint]  WITH CHECK ADD  CONSTRAINT [FK_Complaint_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Complaint] CHECK CONSTRAINT [FK_Complaint_User_CreatedBy]

ALTER TABLE [dbo].[Complaint]  WITH CHECK ADD  CONSTRAINT [FK_Complaint_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Complaint] CHECK CONSTRAINT [FK_Complaint_User_UpdatedBy]

ALTER TABLE [dbo].[Complaint]  WITH CHECK ADD  CONSTRAINT [FK_Complaint_WorkFlowStatus_WorkFlowStatusId] FOREIGN KEY([WorkFlowStatusId])
REFERENCES [dbo].[WorkFlowStatus] ([Id])

ALTER TABLE [dbo].[Complaint] CHECK CONSTRAINT [FK_Complaint_WorkFlowStatus_WorkFlowStatusId]

ALTER TABLE [dbo].[ComplaintComment]  WITH CHECK ADD  CONSTRAINT [FK_ComplaintComment_Complaint_ComplaintId] FOREIGN KEY([ComplaintId])
REFERENCES [dbo].[Complaint] ([Id])

ALTER TABLE [dbo].[ComplaintComment] CHECK CONSTRAINT [FK_ComplaintComment_Complaint_ComplaintId]

ALTER TABLE [dbo].[ComplaintComment]  WITH CHECK ADD  CONSTRAINT [FK_ComplaintComment_User_CommentByUserId] FOREIGN KEY([CommentByUserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ComplaintComment] CHECK CONSTRAINT [FK_ComplaintComment_User_CommentByUserId]

ALTER TABLE [dbo].[ComplaintComment]  WITH CHECK ADD  CONSTRAINT [FK_ComplaintComment_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ComplaintComment] CHECK CONSTRAINT [FK_ComplaintComment_User_CreatedBy]

ALTER TABLE [dbo].[ComplaintComment]  WITH CHECK ADD  CONSTRAINT [FK_ComplaintComment_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ComplaintComment] CHECK CONSTRAINT [FK_ComplaintComment_User_UpdatedBy]

ALTER TABLE [dbo].[CrmBranch]  WITH CHECK ADD  CONSTRAINT [FK_CrmBranch_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[CrmBranch] CHECK CONSTRAINT [FK_CrmBranch_Branch_BranchId]

ALTER TABLE [dbo].[CrmBranch]  WITH CHECK ADD  CONSTRAINT [FK_CrmBranch_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[CrmBranch] CHECK CONSTRAINT [FK_CrmBranch_User_CreatedBy]

ALTER TABLE [dbo].[CrmBranch]  WITH CHECK ADD  CONSTRAINT [FK_CrmBranch_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[CrmBranch] CHECK CONSTRAINT [FK_CrmBranch_User_UpdatedBy]

ALTER TABLE [dbo].[CrmBranch]  WITH CHECK ADD  CONSTRAINT [FK_CrmBranch_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[CrmBranch] CHECK CONSTRAINT [FK_CrmBranch_User_UserId]

ALTER TABLE [dbo].[CrmBranch]  WITH CHECK ADD  CONSTRAINT [FK_CrmBranch_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[CrmBranch] CHECK CONSTRAINT [FK_CrmBranch_UserProfile_UserProfileId]

ALTER TABLE [dbo].[CrmCounsellor]  WITH CHECK ADD  CONSTRAINT [FK_CrmCounsellor_CrmBranch_CrmBranchId] FOREIGN KEY([CrmBranchId])
REFERENCES [dbo].[CrmBranch] ([Id])

ALTER TABLE [dbo].[CrmCounsellor] CHECK CONSTRAINT [FK_CrmCounsellor_CrmBranch_CrmBranchId]

ALTER TABLE [dbo].[CrmCounsellor]  WITH CHECK ADD  CONSTRAINT [FK_CrmCounsellor_Qualification_QualificationId] FOREIGN KEY([QualificationId])
REFERENCES [dbo].[Qualification] ([Id])

ALTER TABLE [dbo].[CrmCounsellor] CHECK CONSTRAINT [FK_CrmCounsellor_Qualification_QualificationId]

ALTER TABLE [dbo].[CrmCounsellor]  WITH CHECK ADD  CONSTRAINT [FK_CrmCounsellor_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[CrmCounsellor] CHECK CONSTRAINT [FK_CrmCounsellor_User_CreatedBy]

ALTER TABLE [dbo].[CrmCounsellor]  WITH CHECK ADD  CONSTRAINT [FK_CrmCounsellor_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[CrmCounsellor] CHECK CONSTRAINT [FK_CrmCounsellor_User_UpdatedBy]

ALTER TABLE [dbo].[CrmCounsellor]  WITH CHECK ADD  CONSTRAINT [FK_CrmCounsellor_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[CrmCounsellor] CHECK CONSTRAINT [FK_CrmCounsellor_User_UserId]

ALTER TABLE [dbo].[CrmCounsellor]  WITH CHECK ADD  CONSTRAINT [FK_CrmCounsellor_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[CrmCounsellor] CHECK CONSTRAINT [FK_CrmCounsellor_UserProfile_UserProfileId]

ALTER TABLE [dbo].[DailyExpense]  WITH CHECK ADD  CONSTRAINT [FK_DailyExpense_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[DailyExpense] CHECK CONSTRAINT [FK_DailyExpense_Branch_BranchId]

ALTER TABLE [dbo].[DailyExpense]  WITH CHECK ADD  CONSTRAINT [FK_DailyExpense_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[DailyExpense] CHECK CONSTRAINT [FK_DailyExpense_User_CreatedBy]

ALTER TABLE [dbo].[DailyExpense]  WITH CHECK ADD  CONSTRAINT [FK_DailyExpense_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[DailyExpense] CHECK CONSTRAINT [FK_DailyExpense_User_UpdatedBy]

ALTER TABLE [dbo].[DashboardConfig]  WITH CHECK ADD  CONSTRAINT [FK_DashboardConfig_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[DashboardConfig] CHECK CONSTRAINT [FK_DashboardConfig_User_UserId]

ALTER TABLE [dbo].[Discount]  WITH CHECK ADD  CONSTRAINT [FK_Discount_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Discount] CHECK CONSTRAINT [FK_Discount_Branch_BranchId]

ALTER TABLE [dbo].[Discount]  WITH CHECK ADD  CONSTRAINT [FK_Discount_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Discount] CHECK CONSTRAINT [FK_Discount_User_CreatedBy]

ALTER TABLE [dbo].[Discount]  WITH CHECK ADD  CONSTRAINT [FK_Discount_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Discount] CHECK CONSTRAINT [FK_Discount_User_UpdatedBy]

ALTER TABLE [dbo].[DiscountStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_DiscountStudentMapping_Discount_CreatedBy] FOREIGN KEY([DiscountId])
REFERENCES [dbo].[Discount] ([Id])

ALTER TABLE [dbo].[DiscountStudentMapping] CHECK CONSTRAINT [FK_DiscountStudentMapping_Discount_CreatedBy]

ALTER TABLE [dbo].[DiscountStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_DiscountStudentMapping_Student_StudentId] FOREIGN KEY([StudentId])
REFERENCES [dbo].[Student] ([Id])

ALTER TABLE [dbo].[DiscountStudentMapping] CHECK CONSTRAINT [FK_DiscountStudentMapping_Student_StudentId]

ALTER TABLE [dbo].[Driver]  WITH CHECK ADD  CONSTRAINT [FK_Driver_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Driver] CHECK CONSTRAINT [FK_Driver_Branch_BranchId]

ALTER TABLE [dbo].[Driver]  WITH CHECK ADD  CONSTRAINT [FK_Driver_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Driver] CHECK CONSTRAINT [FK_Driver_User_UserId]

ALTER TABLE [dbo].[Driver]  WITH CHECK ADD  CONSTRAINT [FK_Driver_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[Driver] CHECK CONSTRAINT [FK_Driver_UserProfile_UserProfileId]

ALTER TABLE [dbo].[EmailDetails]  WITH CHECK ADD  CONSTRAINT [FK_EmailDetails_User_From] FOREIGN KEY([From])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[EmailDetails] CHECK CONSTRAINT [FK_EmailDetails_User_From]

ALTER TABLE [dbo].[EmailLogs]  WITH CHECK ADD  CONSTRAINT [FK_EmailLogs_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[EmailLogs] CHECK CONSTRAINT [FK_EmailLogs_Branch_BranchId]

ALTER TABLE [dbo].[EmailLogs]  WITH CHECK ADD  CONSTRAINT [FK_EmailLogs_Institute_InstituteId] FOREIGN KEY([InstituteId])
REFERENCES [dbo].[Institute] ([Id])

ALTER TABLE [dbo].[EmailLogs] CHECK CONSTRAINT [FK_EmailLogs_Institute_InstituteId]

ALTER TABLE [dbo].[EmailTemplate]  WITH CHECK ADD FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[EmailTemplate]  WITH CHECK ADD FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[EmailTemplate]  WITH CHECK ADD FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Event]  WITH CHECK ADD  CONSTRAINT [FK_Event_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Event] CHECK CONSTRAINT [FK_Event_Branch_BranchId]

ALTER TABLE [dbo].[Event]  WITH CHECK ADD  CONSTRAINT [FK_Event_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Event] CHECK CONSTRAINT [FK_Event_User_CreatedBy]

ALTER TABLE [dbo].[Event]  WITH CHECK ADD  CONSTRAINT [FK_Event_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Event] CHECK CONSTRAINT [FK_Event_User_UpdatedBy]

ALTER TABLE [dbo].[Exam]  WITH CHECK ADD  CONSTRAINT [FK_Exam_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Exam] CHECK CONSTRAINT [FK_Exam_Branch_BranchId]

ALTER TABLE [dbo].[Exam]  WITH CHECK ADD  CONSTRAINT [FK_Exam_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[Exam] CHECK CONSTRAINT [FK_Exam_Class_ClassId]

ALTER TABLE [dbo].[Exam]  WITH CHECK ADD  CONSTRAINT [FK_Exam_ExamType_ExamTypeId] FOREIGN KEY([ExamTypeId])
REFERENCES [dbo].[ExamType] ([Id])

ALTER TABLE [dbo].[Exam] CHECK CONSTRAINT [FK_Exam_ExamType_ExamTypeId]

ALTER TABLE [dbo].[Exam]  WITH CHECK ADD  CONSTRAINT [FK_Exam_GradeSet_GradeSetId] FOREIGN KEY([GradeSetId])
REFERENCES [dbo].[GradeSet] ([Id])

ALTER TABLE [dbo].[Exam] CHECK CONSTRAINT [FK_Exam_GradeSet_GradeSetId]

ALTER TABLE [dbo].[Exam]  WITH CHECK ADD  CONSTRAINT [FK_Exam_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[Exam] CHECK CONSTRAINT [FK_Exam_Subject_SubjectId]

ALTER TABLE [dbo].[Exam]  WITH CHECK ADD  CONSTRAINT [FK_Exam_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Exam] CHECK CONSTRAINT [FK_Exam_User_CreatedBy]

ALTER TABLE [dbo].[Exam]  WITH CHECK ADD  CONSTRAINT [FK_Exam_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Exam] CHECK CONSTRAINT [FK_Exam_User_UpdatedBy]

ALTER TABLE [dbo].[Exam]  WITH CHECK ADD  CONSTRAINT [FK_Exam_WorkFlowStatus_WorkFlowStatusId] FOREIGN KEY([WorkFlowStatusId])
REFERENCES [dbo].[WorkFlowStatus] ([Id])

ALTER TABLE [dbo].[Exam] CHECK CONSTRAINT [FK_Exam_WorkFlowStatus_WorkFlowStatusId]

ALTER TABLE [dbo].[ExamMark]  WITH CHECK ADD  CONSTRAINT [FK_ExamMark_Exam_ExamId] FOREIGN KEY([ExamId])
REFERENCES [dbo].[Exam] ([Id])

ALTER TABLE [dbo].[ExamMark] CHECK CONSTRAINT [FK_ExamMark_Exam_ExamId]

ALTER TABLE [dbo].[ExamMark]  WITH CHECK ADD  CONSTRAINT [FK_ExamMark_StudentAcademicYearMapping_StudentYearMappingId] FOREIGN KEY([StudentYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[ExamMark] CHECK CONSTRAINT [FK_ExamMark_StudentAcademicYearMapping_StudentYearMappingId]

ALTER TABLE [dbo].[ExamMark]  WITH CHECK ADD  CONSTRAINT [FK_ExamMark_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ExamMark] CHECK CONSTRAINT [FK_ExamMark_User_CreatedBy]

ALTER TABLE [dbo].[ExamMark]  WITH CHECK ADD  CONSTRAINT [FK_ExamMark_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ExamMark] CHECK CONSTRAINT [FK_ExamMark_User_UpdatedBy]

ALTER TABLE [dbo].[ExamMark]  WITH CHECK ADD  CONSTRAINT [FK_ExamMark_WorkFlowStatus_WorkFlowStatusId] FOREIGN KEY([WorkFlowStatusId])
REFERENCES [dbo].[WorkFlowStatus] ([Id])

ALTER TABLE [dbo].[ExamMark] CHECK CONSTRAINT [FK_ExamMark_WorkFlowStatus_WorkFlowStatusId]

ALTER TABLE [dbo].[ExamQuestion]  WITH CHECK ADD  CONSTRAINT [FK_ExamQuestion_Exam_ExamId] FOREIGN KEY([ExamId])
REFERENCES [dbo].[Exam] ([Id])

ALTER TABLE [dbo].[ExamQuestion] CHECK CONSTRAINT [FK_ExamQuestion_Exam_ExamId]

ALTER TABLE [dbo].[ExamQuestion]  WITH CHECK ADD  CONSTRAINT [FK_ExamQuestion_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ExamQuestion] CHECK CONSTRAINT [FK_ExamQuestion_User_CreatedBy]

ALTER TABLE [dbo].[ExamQuestion]  WITH CHECK ADD  CONSTRAINT [FK_ExamQuestion_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ExamQuestion] CHECK CONSTRAINT [FK_ExamQuestion_User_UpdatedBy]

ALTER TABLE [dbo].[ExamSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamSectionMapping_Exam_ExamId] FOREIGN KEY([ExamId])
REFERENCES [dbo].[Exam] ([Id])

ALTER TABLE [dbo].[ExamSectionMapping] CHECK CONSTRAINT [FK_ExamSectionMapping_Exam_ExamId]

ALTER TABLE [dbo].[ExamSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[ExamSectionMapping] CHECK CONSTRAINT [FK_ExamSectionMapping_Section_SectionId]

ALTER TABLE [dbo].[ExamStudentAnswer]  WITH CHECK ADD  CONSTRAINT [FK_ExamStudentAnswer_Exam_ExamId] FOREIGN KEY([ExamId])
REFERENCES [dbo].[Exam] ([Id])

ALTER TABLE [dbo].[ExamStudentAnswer] CHECK CONSTRAINT [FK_ExamStudentAnswer_Exam_ExamId]

ALTER TABLE [dbo].[ExamStudentAnswer]  WITH CHECK ADD  CONSTRAINT [FK_ExamStudentAnswer_ExamQuestion_QuestionId] FOREIGN KEY([QuestionId])
REFERENCES [dbo].[ExamQuestion] ([Id])

ALTER TABLE [dbo].[ExamStudentAnswer] CHECK CONSTRAINT [FK_ExamStudentAnswer_ExamQuestion_QuestionId]

ALTER TABLE [dbo].[ExamStudentAnswer]  WITH CHECK ADD  CONSTRAINT [FK_ExamStudentAnswer_StudentAcademicYearMapping_StudentYearMappingId] FOREIGN KEY([StudentYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[ExamStudentAnswer] CHECK CONSTRAINT [FK_ExamStudentAnswer_StudentAcademicYearMapping_StudentYearMappingId]

ALTER TABLE [dbo].[ExamStudentAnswer]  WITH CHECK ADD  CONSTRAINT [FK_ExamStudentAnswer_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ExamStudentAnswer] CHECK CONSTRAINT [FK_ExamStudentAnswer_User_CreatedBy]

ALTER TABLE [dbo].[ExamType]  WITH CHECK ADD  CONSTRAINT [FK_ExamType_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ExamType] CHECK CONSTRAINT [FK_ExamType_Branch_BranchId]

ALTER TABLE [dbo].[ExamType]  WITH CHECK ADD  CONSTRAINT [FK_ExamType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ExamType] CHECK CONSTRAINT [FK_ExamType_User_CreatedBy]

ALTER TABLE [dbo].[ExamType]  WITH CHECK ADD  CONSTRAINT [FK_ExamType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ExamType] CHECK CONSTRAINT [FK_ExamType_User_UpdatedBy]

ALTER TABLE [dbo].[Faculty]  WITH CHECK ADD  CONSTRAINT [FK_Faculty_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Faculty] CHECK CONSTRAINT [FK_Faculty_Branch_BranchId]

ALTER TABLE [dbo].[Faculty]  WITH CHECK ADD  CONSTRAINT [FK_Faculty_Qualification_QualificationId] FOREIGN KEY([QualificationId])
REFERENCES [dbo].[Qualification] ([Id])

ALTER TABLE [dbo].[Faculty] CHECK CONSTRAINT [FK_Faculty_Qualification_QualificationId]

ALTER TABLE [dbo].[Faculty]  WITH CHECK ADD  CONSTRAINT [FK_Faculty_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Faculty] CHECK CONSTRAINT [FK_Faculty_User_UserId]

ALTER TABLE [dbo].[Faculty]  WITH CHECK ADD  CONSTRAINT [FK_Faculty_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[Faculty] CHECK CONSTRAINT [FK_Faculty_UserProfile_UserProfileId]

ALTER TABLE [dbo].[FacultyClassMapping]  WITH CHECK ADD  CONSTRAINT [FK_FacultyClassMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[FacultyClassMapping] CHECK CONSTRAINT [FK_FacultyClassMapping_Class_ClassId]

ALTER TABLE [dbo].[FacultyClassMapping]  WITH CHECK ADD  CONSTRAINT [FK_FacultyClassMapping_Faculty_FacultyId] FOREIGN KEY([FacultyId])
REFERENCES [dbo].[Faculty] ([Id])

ALTER TABLE [dbo].[FacultyClassMapping] CHECK CONSTRAINT [FK_FacultyClassMapping_Faculty_FacultyId]

ALTER TABLE [dbo].[FacultySubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_FacultySubjectMapping_Faculty_FacultyId] FOREIGN KEY([FacultyId])
REFERENCES [dbo].[Faculty] ([Id])

ALTER TABLE [dbo].[FacultySubjectMapping] CHECK CONSTRAINT [FK_FacultySubjectMapping_Faculty_FacultyId]

ALTER TABLE [dbo].[FacultySubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_FacultySubjectMapping_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[FacultySubjectMapping] CHECK CONSTRAINT [FK_FacultySubjectMapping_Subject_SubjectId]

ALTER TABLE [dbo].[Feedback]  WITH CHECK ADD  CONSTRAINT [FK_Feedback_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Feedback] CHECK CONSTRAINT [FK_Feedback_Branch_BranchId]

ALTER TABLE [dbo].[Feedback]  WITH CHECK ADD  CONSTRAINT [FK_Feedback_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Feedback] CHECK CONSTRAINT [FK_Feedback_User_CreatedBy]

ALTER TABLE [dbo].[Feedback]  WITH CHECK ADD  CONSTRAINT [FK_Feedback_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Feedback] CHECK CONSTRAINT [FK_Feedback_User_UpdatedBy]

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Fees] CHECK CONSTRAINT [FK_Fees_Branch_BranchId]

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[Fees] CHECK CONSTRAINT [FK_Fees_Class_ClassId]

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Fees] CHECK CONSTRAINT [FK_Fees_User_CreatedBy]

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Fees] CHECK CONSTRAINT [FK_Fees_User_UpdatedBy]

ALTER TABLE [dbo].[FeesFeesTypeMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesFeesTypeMapping_Fees_FeesId] FOREIGN KEY([FeesId])
REFERENCES [dbo].[Fees] ([Id])

ALTER TABLE [dbo].[FeesFeesTypeMapping] CHECK CONSTRAINT [FK_FeesFeesTypeMapping_Fees_FeesId]

ALTER TABLE [dbo].[FeesFeesTypeMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesFeesTypeMapping_FeesType_FeesTypeId] FOREIGN KEY([FeesTypeId])
REFERENCES [dbo].[FeesType] ([Id])

ALTER TABLE [dbo].[FeesFeesTypeMapping] CHECK CONSTRAINT [FK_FeesFeesTypeMapping_FeesType_FeesTypeId]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[FeesPayment] CHECK CONSTRAINT [FK_FeesPayment_Branch_BranchId]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[FeesPayment] CHECK CONSTRAINT [FK_FeesPayment_Class_ClassId]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_Discount_DiscountId] FOREIGN KEY([DiscountId])
REFERENCES [dbo].[Discount] ([Id])

ALTER TABLE [dbo].[FeesPayment] CHECK CONSTRAINT [FK_FeesPayment_Discount_DiscountId]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_Fees_FeesId] FOREIGN KEY([FeesId])
REFERENCES [dbo].[Fees] ([Id])

ALTER TABLE [dbo].[FeesPayment] CHECK CONSTRAINT [FK_FeesPayment_Fees_FeesId]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_FeesType_FeesTypeId] FOREIGN KEY([FeesTypeId])
REFERENCES [dbo].[FeesType] ([Id])

ALTER TABLE [dbo].[FeesPayment] CHECK CONSTRAINT [FK_FeesPayment_FeesType_FeesTypeId]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[FeesPayment] CHECK CONSTRAINT [FK_FeesPayment_Section_SectionId]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_Student_StudentId] FOREIGN KEY([StudentId])
REFERENCES [dbo].[Student] ([Id])

ALTER TABLE [dbo].[FeesPayment] CHECK CONSTRAINT [FK_FeesPayment_Student_StudentId]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[FeesPayment] CHECK CONSTRAINT [FK_FeesPayment_User_CreatedBy]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[FeesPayment] CHECK CONSTRAINT [FK_FeesPayment_User_UpdatedBy]

ALTER TABLE [dbo].[FeesType]  WITH CHECK ADD  CONSTRAINT [FK_FeesType_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[FeesType] CHECK CONSTRAINT [FK_FeesType_Branch_BranchId]

ALTER TABLE [dbo].[FeesType]  WITH CHECK ADD  CONSTRAINT [FK_FeesType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[FeesType] CHECK CONSTRAINT [FK_FeesType_User_CreatedBy]

ALTER TABLE [dbo].[FeesType]  WITH CHECK ADD  CONSTRAINT [FK_FeesType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[FeesType] CHECK CONSTRAINT [FK_FeesType_User_UpdatedBy]

ALTER TABLE [dbo].[GradeRange]  WITH CHECK ADD FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[GradeRange]  WITH CHECK ADD FOREIGN KEY([GradeSetId])
REFERENCES [dbo].[GradeSet] ([Id])

ALTER TABLE [dbo].[GradeRange]  WITH CHECK ADD FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[GradeSet]  WITH CHECK ADD FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[GradeSet]  WITH CHECK ADD FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[GradeSet]  WITH CHECK ADD FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Holiday]  WITH CHECK ADD FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[HostelRoom]  WITH CHECK ADD FOREIGN KEY([HostelId])
REFERENCES [dbo].[Hostel] ([Id])

ALTER TABLE [dbo].[IcardHistory]  WITH CHECK ADD  CONSTRAINT [FK_IcardHistory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[IcardHistory] CHECK CONSTRAINT [FK_IcardHistory_User_CreatedBy]

ALTER TABLE [dbo].[Institute]  WITH CHECK ADD  CONSTRAINT [FK_Institute_Plan_PlanId] FOREIGN KEY([PlanId])
REFERENCES [dbo].[Plan] ([Id])

ALTER TABLE [dbo].[Institute] CHECK CONSTRAINT [FK_Institute_Plan_PlanId]

ALTER TABLE [dbo].[Institute]  WITH CHECK ADD  CONSTRAINT [FK_Institute_PlanPrice_PlanPriceId] FOREIGN KEY([PlanPriceId])
REFERENCES [dbo].[PlanPrice] ([Id])

ALTER TABLE [dbo].[Institute] CHECK CONSTRAINT [FK_Institute_PlanPrice_PlanPriceId]

ALTER TABLE [dbo].[Institute]  WITH CHECK ADD  CONSTRAINT [FK_Institute_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Institute] CHECK CONSTRAINT [FK_Institute_User_UserId]

ALTER TABLE [dbo].[Institute]  WITH CHECK ADD  CONSTRAINT [FK_Institute_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[Institute] CHECK CONSTRAINT [FK_Institute_UserProfile_UserProfileId]

ALTER TABLE [dbo].[InventoryBillingInvoice]  WITH CHECK ADD  CONSTRAINT [FK_InventoryBillingInvoice_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventoryBillingInvoice] CHECK CONSTRAINT [FK_InventoryBillingInvoice_Branch_BranchId]

ALTER TABLE [dbo].[InventoryBillingInvoice]  WITH CHECK ADD  CONSTRAINT [FK_InventoryBillingInvoice_InventoryStore_StoreId] FOREIGN KEY([StoreId])
REFERENCES [dbo].[InventoryStore] ([Id])

ALTER TABLE [dbo].[InventoryBillingInvoice] CHECK CONSTRAINT [FK_InventoryBillingInvoice_InventoryStore_StoreId]

ALTER TABLE [dbo].[InventoryBillingInvoice]  WITH CHECK ADD  CONSTRAINT [FK_InventoryBillingInvoice_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryBillingInvoice] CHECK CONSTRAINT [FK_InventoryBillingInvoice_User_CreatedBy]

ALTER TABLE [dbo].[InventoryBillingInvoice]  WITH CHECK ADD  CONSTRAINT [FK_InventoryBillingInvoice_User_IssuedTo] FOREIGN KEY([IssuedTo])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryBillingInvoice] CHECK CONSTRAINT [FK_InventoryBillingInvoice_User_IssuedTo]

ALTER TABLE [dbo].[InventoryBillingInvoice]  WITH CHECK ADD  CONSTRAINT [FK_InventoryBillingInvoice_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryBillingInvoice] CHECK CONSTRAINT [FK_InventoryBillingInvoice_User_UpdatedBy]

ALTER TABLE [dbo].[InventoryBillingItemMapping]  WITH CHECK ADD  CONSTRAINT [FK_InventoryBillingItemMapping_InventoryBillingInvoice_BillingId] FOREIGN KEY([BillingId])
REFERENCES [dbo].[InventoryBillingInvoice] ([Id])

ALTER TABLE [dbo].[InventoryBillingItemMapping] CHECK CONSTRAINT [FK_InventoryBillingItemMapping_InventoryBillingInvoice_BillingId]

ALTER TABLE [dbo].[InventoryBillingItemMapping]  WITH CHECK ADD  CONSTRAINT [FK_InventoryBillingItemMapping_InventoryItem_ItemId] FOREIGN KEY([ItemId])
REFERENCES [dbo].[InventoryItem] ([Id])

ALTER TABLE [dbo].[InventoryBillingItemMapping] CHECK CONSTRAINT [FK_InventoryBillingItemMapping_InventoryItem_ItemId]

ALTER TABLE [dbo].[InventoryGRN]  WITH CHECK ADD  CONSTRAINT [FK_InventoryGRN_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventoryGRN] CHECK CONSTRAINT [FK_InventoryGRN_Branch_BranchId]

ALTER TABLE [dbo].[InventoryGRN]  WITH CHECK ADD  CONSTRAINT [FK_InventoryGRN_InventoryPO_POId] FOREIGN KEY([POId])
REFERENCES [dbo].[InventoryPO] ([Id])

ALTER TABLE [dbo].[InventoryGRN] CHECK CONSTRAINT [FK_InventoryGRN_InventoryPO_POId]

ALTER TABLE [dbo].[InventoryGRN]  WITH CHECK ADD  CONSTRAINT [FK_InventoryGRN_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryGRN] CHECK CONSTRAINT [FK_InventoryGRN_User_CreatedBy]

ALTER TABLE [dbo].[InventoryGRN]  WITH CHECK ADD  CONSTRAINT [FK_InventoryGRN_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryGRN] CHECK CONSTRAINT [FK_InventoryGRN_User_UpdatedBy]

ALTER TABLE [dbo].[InventoryGRNItemMapping]  WITH CHECK ADD  CONSTRAINT [FK_InventoryGRNItemMapping_InventoryGRN_GRNId] FOREIGN KEY([GRNId])
REFERENCES [dbo].[InventoryGRN] ([Id])

ALTER TABLE [dbo].[InventoryGRNItemMapping] CHECK CONSTRAINT [FK_InventoryGRNItemMapping_InventoryGRN_GRNId]

ALTER TABLE [dbo].[InventoryGRNItemMapping]  WITH CHECK ADD  CONSTRAINT [FK_InventoryGRNItemMapping_InventoryItem_ItemId] FOREIGN KEY([ItemId])
REFERENCES [dbo].[InventoryItem] ([Id])

ALTER TABLE [dbo].[InventoryGRNItemMapping] CHECK CONSTRAINT [FK_InventoryGRNItemMapping_InventoryItem_ItemId]

ALTER TABLE [dbo].[InventoryItem]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItem_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventoryItem] CHECK CONSTRAINT [FK_InventoryItem_Branch_BranchId]

ALTER TABLE [dbo].[InventoryItem]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItem_InventoryItemCategory_CategoryId] FOREIGN KEY([CategoryId])
REFERENCES [dbo].[InventoryItemCategory] ([Id])

ALTER TABLE [dbo].[InventoryItem] CHECK CONSTRAINT [FK_InventoryItem_InventoryItemCategory_CategoryId]

ALTER TABLE [dbo].[InventoryItem]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItem_InventoryStore_StoreId] FOREIGN KEY([StoreId])
REFERENCES [dbo].[InventoryStore] ([Id])

ALTER TABLE [dbo].[InventoryItem] CHECK CONSTRAINT [FK_InventoryItem_InventoryStore_StoreId]

ALTER TABLE [dbo].[InventoryItem]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItem_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryItem] CHECK CONSTRAINT [FK_InventoryItem_User_CreatedBy]

ALTER TABLE [dbo].[InventoryItem]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItem_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryItem] CHECK CONSTRAINT [FK_InventoryItem_User_UpdatedBy]

ALTER TABLE [dbo].[InventoryItemCategory]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItemCategory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventoryItemCategory] CHECK CONSTRAINT [FK_InventoryItemCategory_Branch_BranchId]

ALTER TABLE [dbo].[InventoryItemCategory]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItemCategory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryItemCategory] CHECK CONSTRAINT [FK_InventoryItemCategory_User_CreatedBy]

ALTER TABLE [dbo].[InventoryItemCategory]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItemCategory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryItemCategory] CHECK CONSTRAINT [FK_InventoryItemCategory_User_UpdatedBy]

ALTER TABLE [dbo].[InventoryItemRequest]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItemRequest_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventoryItemRequest] CHECK CONSTRAINT [FK_InventoryItemRequest_Branch_BranchId]

ALTER TABLE [dbo].[InventoryItemRequest]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItemRequest_InventoryStore_StoreId] FOREIGN KEY([StoreId])
REFERENCES [dbo].[InventoryStore] ([Id])

ALTER TABLE [dbo].[InventoryItemRequest] CHECK CONSTRAINT [FK_InventoryItemRequest_InventoryStore_StoreId]

ALTER TABLE [dbo].[InventoryItemRequest]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItemRequest_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryItemRequest] CHECK CONSTRAINT [FK_InventoryItemRequest_User_CreatedBy]

ALTER TABLE [dbo].[InventoryItemRequest]  WITH CHECK ADD  CONSTRAINT [FK_InventoryItemRequest_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryItemRequest] CHECK CONSTRAINT [FK_InventoryItemRequest_User_UpdatedBy]

ALTER TABLE [dbo].[InventoryPO]  WITH CHECK ADD  CONSTRAINT [FK_InventoryPO_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventoryPO] CHECK CONSTRAINT [FK_InventoryPO_Branch_BranchId]

ALTER TABLE [dbo].[InventoryPO]  WITH CHECK ADD  CONSTRAINT [FK_InventoryPO_InventoryItemRequest_RequestId] FOREIGN KEY([RequestId])
REFERENCES [dbo].[InventoryItemRequest] ([Id])

ALTER TABLE [dbo].[InventoryPO] CHECK CONSTRAINT [FK_InventoryPO_InventoryItemRequest_RequestId]

ALTER TABLE [dbo].[InventoryPO]  WITH CHECK ADD  CONSTRAINT [FK_InventoryPO_InventoryStore_StoreId] FOREIGN KEY([StoreId])
REFERENCES [dbo].[InventoryStore] ([Id])

ALTER TABLE [dbo].[InventoryPO] CHECK CONSTRAINT [FK_InventoryPO_InventoryStore_StoreId]

ALTER TABLE [dbo].[InventoryPO]  WITH CHECK ADD  CONSTRAINT [FK_InventoryPO_InventorySupplier_SupplierId] FOREIGN KEY([SupplierId])
REFERENCES [dbo].[InventorySupplier] ([Id])

ALTER TABLE [dbo].[InventoryPO] CHECK CONSTRAINT [FK_InventoryPO_InventorySupplier_SupplierId]

ALTER TABLE [dbo].[InventoryPO]  WITH CHECK ADD  CONSTRAINT [FK_InventoryPO_InventorySupplierType_SupplierTypeId] FOREIGN KEY([SupplierTypeId])
REFERENCES [dbo].[InventorySupplierType] ([Id])

ALTER TABLE [dbo].[InventoryPO] CHECK CONSTRAINT [FK_InventoryPO_InventorySupplierType_SupplierTypeId]

ALTER TABLE [dbo].[InventoryPO]  WITH CHECK ADD  CONSTRAINT [FK_InventoryPO_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryPO] CHECK CONSTRAINT [FK_InventoryPO_User_CreatedBy]

ALTER TABLE [dbo].[InventoryPO]  WITH CHECK ADD  CONSTRAINT [FK_InventoryPO_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryPO] CHECK CONSTRAINT [FK_InventoryPO_User_UpdatedBy]

ALTER TABLE [dbo].[InventoryPOItemMapping]  WITH CHECK ADD  CONSTRAINT [FK_InventoryPOItemMapping_InventoryItem_ItemId] FOREIGN KEY([ItemId])
REFERENCES [dbo].[InventoryItem] ([Id])

ALTER TABLE [dbo].[InventoryPOItemMapping] CHECK CONSTRAINT [FK_InventoryPOItemMapping_InventoryItem_ItemId]

ALTER TABLE [dbo].[InventoryPOItemMapping]  WITH CHECK ADD  CONSTRAINT [FK_InventoryPOItemMapping_InventoryPO_POId] FOREIGN KEY([POId])
REFERENCES [dbo].[InventoryPO] ([Id])

ALTER TABLE [dbo].[InventoryPOItemMapping] CHECK CONSTRAINT [FK_InventoryPOItemMapping_InventoryPO_POId]

ALTER TABLE [dbo].[InventoryRequestItemMapping]  WITH CHECK ADD  CONSTRAINT [FK_InventoryRequestItemMapping_InventoryItem_ItemId] FOREIGN KEY([ItemId])
REFERENCES [dbo].[InventoryItem] ([Id])

ALTER TABLE [dbo].[InventoryRequestItemMapping] CHECK CONSTRAINT [FK_InventoryRequestItemMapping_InventoryItem_ItemId]

ALTER TABLE [dbo].[InventoryRequestItemMapping]  WITH CHECK ADD  CONSTRAINT [FK_InventoryRequestItemMapping_InventoryItemRequest_RequestId] FOREIGN KEY([RequestId])
REFERENCES [dbo].[InventoryItemRequest] ([Id])

ALTER TABLE [dbo].[InventoryRequestItemMapping] CHECK CONSTRAINT [FK_InventoryRequestItemMapping_InventoryItemRequest_RequestId]

ALTER TABLE [dbo].[InventoryStore]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStore_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventoryStore] CHECK CONSTRAINT [FK_InventoryStore_Branch_BranchId]

ALTER TABLE [dbo].[InventoryStore]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStore_InventoryStoreCategory_StoreCategoryId] FOREIGN KEY([StoreCategoryId])
REFERENCES [dbo].[InventoryStoreCategory] ([Id])

ALTER TABLE [dbo].[InventoryStore] CHECK CONSTRAINT [FK_InventoryStore_InventoryStoreCategory_StoreCategoryId]

ALTER TABLE [dbo].[InventoryStore]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStore_InventoryStoreType_StoreTypeId] FOREIGN KEY([StoreTypeId])
REFERENCES [dbo].[InventoryStoreType] ([Id])

ALTER TABLE [dbo].[InventoryStore] CHECK CONSTRAINT [FK_InventoryStore_InventoryStoreType_StoreTypeId]

ALTER TABLE [dbo].[InventoryStore]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStore_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryStore] CHECK CONSTRAINT [FK_InventoryStore_User_CreatedBy]

ALTER TABLE [dbo].[InventoryStore]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStore_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryStore] CHECK CONSTRAINT [FK_InventoryStore_User_UpdatedBy]

ALTER TABLE [dbo].[InventoryStoreCategory]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStoreCategory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventoryStoreCategory] CHECK CONSTRAINT [FK_InventoryStoreCategory_Branch_BranchId]

ALTER TABLE [dbo].[InventoryStoreCategory]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStoreCategory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryStoreCategory] CHECK CONSTRAINT [FK_InventoryStoreCategory_User_CreatedBy]

ALTER TABLE [dbo].[InventoryStoreCategory]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStoreCategory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryStoreCategory] CHECK CONSTRAINT [FK_InventoryStoreCategory_User_UpdatedBy]

ALTER TABLE [dbo].[InventoryStoreType]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStoreType_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventoryStoreType] CHECK CONSTRAINT [FK_InventoryStoreType_Branch_BranchId]

ALTER TABLE [dbo].[InventoryStoreType]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStoreType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryStoreType] CHECK CONSTRAINT [FK_InventoryStoreType_User_CreatedBy]

ALTER TABLE [dbo].[InventoryStoreType]  WITH CHECK ADD  CONSTRAINT [FK_InventoryStoreType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventoryStoreType] CHECK CONSTRAINT [FK_InventoryStoreType_User_UpdatedBy]

ALTER TABLE [dbo].[InventorySupplier]  WITH CHECK ADD  CONSTRAINT [FK_InventorySupplier_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventorySupplier] CHECK CONSTRAINT [FK_InventorySupplier_Branch_BranchId]

ALTER TABLE [dbo].[InventorySupplier]  WITH CHECK ADD  CONSTRAINT [FK_InventorySupplier_InventorySupplierType_SupplierTypeId] FOREIGN KEY([SupplierTypeId])
REFERENCES [dbo].[InventorySupplierType] ([Id])

ALTER TABLE [dbo].[InventorySupplier] CHECK CONSTRAINT [FK_InventorySupplier_InventorySupplierType_SupplierTypeId]

ALTER TABLE [dbo].[InventorySupplier]  WITH CHECK ADD  CONSTRAINT [FK_InventorySupplier_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventorySupplier] CHECK CONSTRAINT [FK_InventorySupplier_User_CreatedBy]

ALTER TABLE [dbo].[InventorySupplier]  WITH CHECK ADD  CONSTRAINT [FK_InventorySupplier_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventorySupplier] CHECK CONSTRAINT [FK_InventorySupplier_User_UpdatedBy]

ALTER TABLE [dbo].[InventorySupplierType]  WITH CHECK ADD  CONSTRAINT [FK_InventorySupplierType_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[InventorySupplierType] CHECK CONSTRAINT [FK_InventorySupplierType_Branch_BranchId]

ALTER TABLE [dbo].[InventorySupplierType]  WITH CHECK ADD  CONSTRAINT [FK_InventorySupplierType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventorySupplierType] CHECK CONSTRAINT [FK_InventorySupplierType_User_CreatedBy]

ALTER TABLE [dbo].[InventorySupplierType]  WITH CHECK ADD  CONSTRAINT [FK_InventorySupplierType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[InventorySupplierType] CHECK CONSTRAINT [FK_InventorySupplierType_User_UpdatedBy]

ALTER TABLE [dbo].[Meeting]  WITH CHECK ADD  CONSTRAINT [FK_Meeting_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Meeting] CHECK CONSTRAINT [FK_Meeting_Branch_BranchId]

ALTER TABLE [dbo].[Meeting]  WITH CHECK ADD  CONSTRAINT [FK_Meeting_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[Meeting] CHECK CONSTRAINT [FK_Meeting_Class_ClassId]

ALTER TABLE [dbo].[Meeting]  WITH CHECK ADD  CONSTRAINT [FK_Meeting_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[Meeting] CHECK CONSTRAINT [FK_Meeting_Section_SectionId]

ALTER TABLE [dbo].[Meeting]  WITH CHECK ADD  CONSTRAINT [FK_Meeting_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[Meeting] CHECK CONSTRAINT [FK_Meeting_Subject_SubjectId]

ALTER TABLE [dbo].[Meeting]  WITH CHECK ADD  CONSTRAINT [FK_Meeting_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Meeting] CHECK CONSTRAINT [FK_Meeting_User_CreatedBy]

ALTER TABLE [dbo].[Meeting]  WITH CHECK ADD  CONSTRAINT [FK_Meeting_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Meeting] CHECK CONSTRAINT [FK_Meeting_User_UpdatedBy]

ALTER TABLE [dbo].[Notes]  WITH CHECK ADD FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Notes]  WITH CHECK ADD FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Notes]  WITH CHECK ADD FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Notes]  WITH CHECK ADD FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[NoticeBoard]  WITH CHECK ADD  CONSTRAINT [FK_NoticeBoard_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[NoticeBoard] CHECK CONSTRAINT [FK_NoticeBoard_Branch_BranchId]

ALTER TABLE [dbo].[NoticeBoard]  WITH CHECK ADD  CONSTRAINT [FK_NoticeBoard_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[NoticeBoard] CHECK CONSTRAINT [FK_NoticeBoard_Class_ClassId]

ALTER TABLE [dbo].[NoticeBoard]  WITH CHECK ADD  CONSTRAINT [FK_NoticeBoard_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[NoticeBoard] CHECK CONSTRAINT [FK_NoticeBoard_Section_SectionId]

ALTER TABLE [dbo].[NoticeBoard]  WITH CHECK ADD  CONSTRAINT [FK_NoticeBoard_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[NoticeBoard] CHECK CONSTRAINT [FK_NoticeBoard_User_CreatedBy]

ALTER TABLE [dbo].[NoticeBoard]  WITH CHECK ADD  CONSTRAINT [FK_NoticeBoard_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[NoticeBoard] CHECK CONSTRAINT [FK_NoticeBoard_User_UpdatedBy]

ALTER TABLE [dbo].[NotificationConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_NotificationConfiguration_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[NotificationConfiguration] CHECK CONSTRAINT [FK_NotificationConfiguration_Branch_BranchId]

ALTER TABLE [dbo].[NotificationConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_NotificationConfiguration_ReferenceData_EventId] FOREIGN KEY([EventId])
REFERENCES [dbo].[ReferenceData] ([Id])

ALTER TABLE [dbo].[NotificationConfiguration] CHECK CONSTRAINT [FK_NotificationConfiguration_ReferenceData_EventId]

ALTER TABLE [dbo].[OpinionPoll]  WITH CHECK ADD  CONSTRAINT [FK_OpinionPoll_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[OpinionPoll] CHECK CONSTRAINT [FK_OpinionPoll_Branch_BranchId]

ALTER TABLE [dbo].[OpinionPoll]  WITH CHECK ADD  CONSTRAINT [FK_OpinionPoll_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[OpinionPoll] CHECK CONSTRAINT [FK_OpinionPoll_User_CreatedBy]

ALTER TABLE [dbo].[OpinionPoll]  WITH CHECK ADD  CONSTRAINT [FK_OpinionPoll_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[OpinionPoll] CHECK CONSTRAINT [FK_OpinionPoll_User_UpdatedBy]

ALTER TABLE [dbo].[Payslip]  WITH CHECK ADD  CONSTRAINT [FK_Payslip_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Payslip] CHECK CONSTRAINT [FK_Payslip_Branch_BranchId]

ALTER TABLE [dbo].[Payslip]  WITH CHECK ADD  CONSTRAINT [FK_Payslip_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Payslip] CHECK CONSTRAINT [FK_Payslip_User_CreatedBy]

ALTER TABLE [dbo].[Payslip]  WITH CHECK ADD  CONSTRAINT [FK_Payslip_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Payslip] CHECK CONSTRAINT [FK_Payslip_User_UpdatedBy]

ALTER TABLE [dbo].[Payslip]  WITH CHECK ADD  CONSTRAINT [FK_Payslip_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Payslip] CHECK CONSTRAINT [FK_Payslip_User_UserId]

ALTER TABLE [dbo].[PermissionSet]  WITH CHECK ADD FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[PermissionSet]  WITH CHECK ADD FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[PlanPrice]  WITH CHECK ADD  CONSTRAINT [FK_PlanPrice_Plan_PlanId] FOREIGN KEY([PlanId])
REFERENCES [dbo].[Plan] ([Id])

ALTER TABLE [dbo].[PlanPrice] CHECK CONSTRAINT [FK_PlanPrice_Plan_PlanId]

ALTER TABLE [dbo].[PlanPurchaseHistory]  WITH CHECK ADD  CONSTRAINT [FK_PlanPurchaseHistory_Institute_InstituteId] FOREIGN KEY([InstituteId])
REFERENCES [dbo].[Institute] ([Id])

ALTER TABLE [dbo].[PlanPurchaseHistory] CHECK CONSTRAINT [FK_PlanPurchaseHistory_Institute_InstituteId]

ALTER TABLE [dbo].[PlanPurchaseHistory]  WITH CHECK ADD  CONSTRAINT [FK_PlanPurchaseHistory_Plan_PlanId] FOREIGN KEY([PlanId])
REFERENCES [dbo].[Plan] ([Id])

ALTER TABLE [dbo].[PlanPurchaseHistory] CHECK CONSTRAINT [FK_PlanPurchaseHistory_Plan_PlanId]

ALTER TABLE [dbo].[PlanPurchaseHistory]  WITH CHECK ADD  CONSTRAINT [FK_PlanPurchaseHistory_PlanPrice_PlanPriceId] FOREIGN KEY([PlanPriceId])
REFERENCES [dbo].[PlanPrice] ([Id])

ALTER TABLE [dbo].[PlanPurchaseHistory] CHECK CONSTRAINT [FK_PlanPurchaseHistory_PlanPrice_PlanPriceId]

ALTER TABLE [dbo].[Principal]  WITH CHECK ADD  CONSTRAINT [FK_Principal_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Principal] CHECK CONSTRAINT [FK_Principal_Branch_BranchId]

ALTER TABLE [dbo].[Principal]  WITH CHECK ADD  CONSTRAINT [FK_Principal_Qualification_QualificationId] FOREIGN KEY([QualificationId])
REFERENCES [dbo].[Qualification] ([Id])

ALTER TABLE [dbo].[Principal] CHECK CONSTRAINT [FK_Principal_Qualification_QualificationId]

ALTER TABLE [dbo].[Principal]  WITH CHECK ADD  CONSTRAINT [FK_Principal_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Principal] CHECK CONSTRAINT [FK_Principal_User_UserId]

ALTER TABLE [dbo].[Principal]  WITH CHECK ADD  CONSTRAINT [FK_Principal_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[Principal] CHECK CONSTRAINT [FK_Principal_UserProfile_UserProfileId]

ALTER TABLE [dbo].[Qualification]  WITH CHECK ADD  CONSTRAINT [FK_Qualification_CrmBranch_CrmBranchId] FOREIGN KEY([CrmBranchId])
REFERENCES [dbo].[CrmBranch] ([Id])

ALTER TABLE [dbo].[Qualification] CHECK CONSTRAINT [FK_Qualification_CrmBranch_CrmBranchId]

ALTER TABLE [dbo].[RoomAllocation]  WITH CHECK ADD FOREIGN KEY([RoomId])
REFERENCES [dbo].[HostelRoom] ([Id])

ALTER TABLE [dbo].[RoomAllocation]  WITH CHECK ADD  CONSTRAINT [FK_RoomAllocation_Student_StudentId] FOREIGN KEY([StudentId])
REFERENCES [dbo].[Student] ([Id])

ALTER TABLE [dbo].[RoomAllocation] CHECK CONSTRAINT [FK_RoomAllocation_Student_StudentId]

ALTER TABLE [dbo].[Section]  WITH CHECK ADD  CONSTRAINT [FK_Section_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Section] CHECK CONSTRAINT [FK_Section_Branch_BranchId]

ALTER TABLE [dbo].[Setting]  WITH CHECK ADD  CONSTRAINT [FK_Setting_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Setting] CHECK CONSTRAINT [FK_Setting_Branch_BranchId]

ALTER TABLE [dbo].[Student]  WITH CHECK ADD  CONSTRAINT [FK_Student_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Student] CHECK CONSTRAINT [FK_Student_Branch_BranchId]

ALTER TABLE [dbo].[Student]  WITH CHECK ADD  CONSTRAINT [FK_Student_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Student] CHECK CONSTRAINT [FK_Student_User_UserId]

ALTER TABLE [dbo].[Student]  WITH CHECK ADD  CONSTRAINT [FK_Student_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[Student] CHECK CONSTRAINT [FK_Student_UserProfile_UserProfileId]

ALTER TABLE [dbo].[StudentAcademicYearMapping]  WITH CHECK ADD  CONSTRAINT [FK_StudentAcademicYearMapping_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[StudentAcademicYearMapping] CHECK CONSTRAINT [FK_StudentAcademicYearMapping_AcademicYear_AcademicYearId]

ALTER TABLE [dbo].[StudentAcademicYearMapping]  WITH CHECK ADD  CONSTRAINT [FK_StudentAcademicYearMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[StudentAcademicYearMapping] CHECK CONSTRAINT [FK_StudentAcademicYearMapping_Class_ClassId]

ALTER TABLE [dbo].[StudentAcademicYearMapping]  WITH CHECK ADD  CONSTRAINT [FK_StudentAcademicYearMapping_Student_StudentId] FOREIGN KEY([StudentId])
REFERENCES [dbo].[Student] ([Id])

ALTER TABLE [dbo].[StudentAcademicYearMapping] CHECK CONSTRAINT [FK_StudentAcademicYearMapping_Student_StudentId]

ALTER TABLE [dbo].[StudyMaterial]  WITH CHECK ADD  CONSTRAINT [FK_StudyMaterial_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[StudyMaterial] CHECK CONSTRAINT [FK_StudyMaterial_Branch_BranchId]

ALTER TABLE [dbo].[StudyMaterial]  WITH CHECK ADD  CONSTRAINT [FK_StudyMaterial_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[StudyMaterial] CHECK CONSTRAINT [FK_StudyMaterial_Class_ClassId]

ALTER TABLE [dbo].[StudyMaterial]  WITH CHECK ADD  CONSTRAINT [FK_StudyMaterial_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[StudyMaterial] CHECK CONSTRAINT [FK_StudyMaterial_User_CreatedBy]

ALTER TABLE [dbo].[StudyMaterial]  WITH CHECK ADD  CONSTRAINT [FK_StudyMaterial_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[StudyMaterial] CHECK CONSTRAINT [FK_StudyMaterial_User_UpdatedBy]

ALTER TABLE [dbo].[Subject]  WITH CHECK ADD  CONSTRAINT [FK_Subject_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Subject] CHECK CONSTRAINT [FK_Subject_Branch_BranchId]

ALTER TABLE [dbo].[Syllabus]  WITH CHECK ADD  CONSTRAINT [FK_Syllabus_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Syllabus] CHECK CONSTRAINT [FK_Syllabus_Branch_BranchId]

ALTER TABLE [dbo].[Syllabus]  WITH CHECK ADD  CONSTRAINT [FK_Syllabus_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[Syllabus] CHECK CONSTRAINT [FK_Syllabus_Class_ClassId]

ALTER TABLE [dbo].[Syllabus]  WITH CHECK ADD  CONSTRAINT [FK_Syllabus_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[Syllabus] CHECK CONSTRAINT [FK_Syllabus_Subject_SubjectId]

ALTER TABLE [dbo].[SyllabusTopicMapping]  WITH CHECK ADD  CONSTRAINT [FK_SyllabusTopicMapping_Syllabus_SyllabusId] FOREIGN KEY([SyllabusId])
REFERENCES [dbo].[Syllabus] ([Id])

ALTER TABLE [dbo].[SyllabusTopicMapping] CHECK CONSTRAINT [FK_SyllabusTopicMapping_Syllabus_SyllabusId]

ALTER TABLE [dbo].[Task]  WITH CHECK ADD  CONSTRAINT [FK_Task_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Task] CHECK CONSTRAINT [FK_Task_Branch_BranchId]

ALTER TABLE [dbo].[Task]  WITH CHECK ADD  CONSTRAINT [FK_Task_TaskType_TaskTypeId] FOREIGN KEY([TaskTypeId])
REFERENCES [dbo].[TaskType] ([Id])

ALTER TABLE [dbo].[Task] CHECK CONSTRAINT [FK_Task_TaskType_TaskTypeId]

ALTER TABLE [dbo].[Task]  WITH CHECK ADD  CONSTRAINT [FK_Task_User_AssigneeUserId] FOREIGN KEY([AssigneeUserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Task] CHECK CONSTRAINT [FK_Task_User_AssigneeUserId]

ALTER TABLE [dbo].[Task]  WITH CHECK ADD  CONSTRAINT [FK_Task_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Task] CHECK CONSTRAINT [FK_Task_User_CreatedBy]

ALTER TABLE [dbo].[Task]  WITH CHECK ADD  CONSTRAINT [FK_Task_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Task] CHECK CONSTRAINT [FK_Task_User_UpdatedBy]

ALTER TABLE [dbo].[Task]  WITH CHECK ADD  CONSTRAINT [FK_Task_WorkFlowStatus_WorkFlowStatusId] FOREIGN KEY([WorkFlowStatusId])
REFERENCES [dbo].[WorkFlowStatus] ([Id])

ALTER TABLE [dbo].[Task] CHECK CONSTRAINT [FK_Task_WorkFlowStatus_WorkFlowStatusId]

ALTER TABLE [dbo].[TaskType]  WITH CHECK ADD  CONSTRAINT [FK_TaskType_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[TaskType] CHECK CONSTRAINT [FK_TaskType_Branch_BranchId]

ALTER TABLE [dbo].[TaskType]  WITH CHECK ADD  CONSTRAINT [FK_TaskType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TaskType] CHECK CONSTRAINT [FK_TaskType_User_CreatedBy]

ALTER TABLE [dbo].[TaskType]  WITH CHECK ADD  CONSTRAINT [FK_TaskType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TaskType] CHECK CONSTRAINT [FK_TaskType_User_UpdatedBy]

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD  CONSTRAINT [FK_Timetable_ClassRoom_ClassRoomId] FOREIGN KEY([ClassRoomId])
REFERENCES [dbo].[ClassRoom] ([Id])

ALTER TABLE [dbo].[Timetable] CHECK CONSTRAINT [FK_Timetable_ClassRoom_ClassRoomId]

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD  CONSTRAINT [FK_Timetable_ClassSectionMapping_ClassSectionMappingId] FOREIGN KEY([ClassSectionMappingId])
REFERENCES [dbo].[ClassSectionMapping] ([Id])

ALTER TABLE [dbo].[Timetable] CHECK CONSTRAINT [FK_Timetable_ClassSectionMapping_ClassSectionMappingId]

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD  CONSTRAINT [FK_Timetable_Faculty_FacultyId] FOREIGN KEY([FacultyId])
REFERENCES [dbo].[Faculty] ([Id])

ALTER TABLE [dbo].[Timetable] CHECK CONSTRAINT [FK_Timetable_Faculty_FacultyId]

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD  CONSTRAINT [FK_Timetable_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[Timetable] CHECK CONSTRAINT [FK_Timetable_Subject_SubjectId]

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD  CONSTRAINT [FK_Timetable_TimingSlot_TimingSlotId] FOREIGN KEY([TimingSlotId])
REFERENCES [dbo].[TimingSlot] ([Id])

ALTER TABLE [dbo].[Timetable] CHECK CONSTRAINT [FK_Timetable_TimingSlot_TimingSlotId]

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD  CONSTRAINT [FK_Timetable_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Timetable] CHECK CONSTRAINT [FK_Timetable_User_UpdatedBy]

ALTER TABLE [dbo].[TimingSet]  WITH CHECK ADD  CONSTRAINT [FK_TimingSet_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[TimingSet] CHECK CONSTRAINT [FK_TimingSet_Branch_BranchId]

ALTER TABLE [dbo].[TimingSet]  WITH CHECK ADD  CONSTRAINT [FK_TimingSet_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TimingSet] CHECK CONSTRAINT [FK_TimingSet_User_CreatedBy]

ALTER TABLE [dbo].[TimingSet]  WITH CHECK ADD  CONSTRAINT [FK_TimingSet_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TimingSet] CHECK CONSTRAINT [FK_TimingSet_User_UpdatedBy]

ALTER TABLE [dbo].[TimingSetAllocation]  WITH CHECK ADD  CONSTRAINT [FK_TimingSetAllocation_ClassSectionMapping_ClassSectionMappingId] FOREIGN KEY([ClassSectionMappingId])
REFERENCES [dbo].[ClassSectionMapping] ([Id])

ALTER TABLE [dbo].[TimingSetAllocation] CHECK CONSTRAINT [FK_TimingSetAllocation_ClassSectionMapping_ClassSectionMappingId]

ALTER TABLE [dbo].[TimingSetAllocation]  WITH CHECK ADD  CONSTRAINT [FK_TimingSetAllocation_TimingSet_TimingSetId] FOREIGN KEY([TimingSetId])
REFERENCES [dbo].[TimingSet] ([Id])

ALTER TABLE [dbo].[TimingSetAllocation] CHECK CONSTRAINT [FK_TimingSetAllocation_TimingSet_TimingSetId]

ALTER TABLE [dbo].[TimingSetAllocation]  WITH CHECK ADD  CONSTRAINT [FK_TimingSetAllocation_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TimingSetAllocation] CHECK CONSTRAINT [FK_TimingSetAllocation_User_UpdatedBy]

ALTER TABLE [dbo].[TimingSlot]  WITH CHECK ADD  CONSTRAINT [FK_TimingSlot_TimingSet_TimingSetId] FOREIGN KEY([TimingSetId])
REFERENCES [dbo].[TimingSet] ([Id])

ALTER TABLE [dbo].[TimingSlot] CHECK CONSTRAINT [FK_TimingSlot_TimingSet_TimingSetId]

ALTER TABLE [dbo].[TimingSlot]  WITH CHECK ADD  CONSTRAINT [FK_TimingSlot_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TimingSlot] CHECK CONSTRAINT [FK_TimingSlot_User_CreatedBy]

ALTER TABLE [dbo].[TimingSlot]  WITH CHECK ADD  CONSTRAINT [FK_TimingSlot_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TimingSlot] CHECK CONSTRAINT [FK_TimingSlot_User_UpdatedBy]

ALTER TABLE [dbo].[User]  WITH CHECK ADD  CONSTRAINT [FK_User_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[User] CHECK CONSTRAINT [FK_User_Branch_BranchId]

ALTER TABLE [dbo].[User]  WITH CHECK ADD  CONSTRAINT [FK_User_CrmBranch_CrmBranchId] FOREIGN KEY([CrmBranchId])
REFERENCES [dbo].[CrmBranch] ([Id])

ALTER TABLE [dbo].[User] CHECK CONSTRAINT [FK_User_CrmBranch_CrmBranchId]

ALTER TABLE [dbo].[User]  WITH CHECK ADD  CONSTRAINT [FK_User_RolesAndAccess_RolesAndAccessId] FOREIGN KEY([PermissionSetId])
REFERENCES [dbo].[PermissionSet] ([Id])

ALTER TABLE [dbo].[User] CHECK CONSTRAINT [FK_User_RolesAndAccess_RolesAndAccessId]

ALTER TABLE [dbo].[User]  WITH CHECK ADD  CONSTRAINT [FK_User_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id])

ALTER TABLE [dbo].[User] CHECK CONSTRAINT [FK_User_UserProfile_UserProfileId]

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[UserDocument] CHECK CONSTRAINT [FK_UserDocument_Branch_BranchId]

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserDocument] CHECK CONSTRAINT [FK_UserDocument_User_CreatedBy]

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserDocument] CHECK CONSTRAINT [FK_UserDocument_User_UpdatedBy]

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserDocument] CHECK CONSTRAINT [FK_UserDocument_User_UserId]

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_UserDocumentType_UserDocumentTypeId] FOREIGN KEY([UserDocumentTypeId])
REFERENCES [dbo].[UserDocumentType] ([Id])

ALTER TABLE [dbo].[UserDocument] CHECK CONSTRAINT [FK_UserDocument_UserDocumentType_UserDocumentTypeId]

ALTER TABLE [dbo].[UserDocumentType]  WITH CHECK ADD  CONSTRAINT [FK_UserDocumentType_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[UserDocumentType] CHECK CONSTRAINT [FK_UserDocumentType_Branch_BranchId]

ALTER TABLE [dbo].[UserDocumentType]  WITH CHECK ADD  CONSTRAINT [FK_UserDocumentType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserDocumentType] CHECK CONSTRAINT [FK_UserDocumentType_User_CreatedBy]

ALTER TABLE [dbo].[UserDocumentType]  WITH CHECK ADD  CONSTRAINT [FK_UserDocumentType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserDocumentType] CHECK CONSTRAINT [FK_UserDocumentType_User_UpdatedBy]

ALTER TABLE [dbo].[UserFeedback]  WITH CHECK ADD  CONSTRAINT [FK_UserFeedback_Feedback_FeedbackId] FOREIGN KEY([FeedbackId])
REFERENCES [dbo].[Feedback] ([Id])

ALTER TABLE [dbo].[UserFeedback] CHECK CONSTRAINT [FK_UserFeedback_Feedback_FeedbackId]

ALTER TABLE [dbo].[UserFeedback]  WITH CHECK ADD  CONSTRAINT [FK_UserFeedback_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserFeedback] CHECK CONSTRAINT [FK_UserFeedback_User_CreatedBy]

ALTER TABLE [dbo].[UserOpinion]  WITH CHECK ADD  CONSTRAINT [FK_UserOpinion_OpinionPoll_OpinionPollId] FOREIGN KEY([OpinionPollId])
REFERENCES [dbo].[OpinionPoll] ([Id])

ALTER TABLE [dbo].[UserOpinion] CHECK CONSTRAINT [FK_UserOpinion_OpinionPoll_OpinionPollId]

ALTER TABLE [dbo].[UserOpinion]  WITH CHECK ADD  CONSTRAINT [FK_UserOpinion_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserOpinion] CHECK CONSTRAINT [FK_UserOpinion_User_CreatedBy]

ALTER TABLE [dbo].[UserProfile]  WITH CHECK ADD  CONSTRAINT [FK_UserProfile_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[UserProfile] CHECK CONSTRAINT [FK_UserProfile_Branch_BranchId]

ALTER TABLE [dbo].[UserProfile]  WITH CHECK ADD  CONSTRAINT [FK_UserProfile_CrmBranch_CrmBranchId] FOREIGN KEY([CrmBranchId])
REFERENCES [dbo].[CrmBranch] ([Id])

ALTER TABLE [dbo].[UserProfile] CHECK CONSTRAINT [FK_UserProfile_CrmBranch_CrmBranchId]

ALTER TABLE [dbo].[VisitorLogs]  WITH CHECK ADD  CONSTRAINT [FK_VisitorLogs_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[VisitorLogs] CHECK CONSTRAINT [FK_VisitorLogs_Branch_BranchId]

ALTER TABLE [dbo].[VisitorLogs]  WITH CHECK ADD  CONSTRAINT [FK_VisitorLogs_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[VisitorLogs] CHECK CONSTRAINT [FK_VisitorLogs_User_CreatedBy]

ALTER TABLE [dbo].[VisitorLogs]  WITH CHECK ADD  CONSTRAINT [FK_VisitorLogs_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[VisitorLogs] CHECK CONSTRAINT [FK_VisitorLogs_User_UpdatedBy]

ALTER TABLE [dbo].[WorkFlowEntityStatusMapping]  WITH CHECK ADD  CONSTRAINT [FK_WorkFlowEntityStatusMapping_WorkFlowEntity_EntityId] FOREIGN KEY([EntityId])
REFERENCES [dbo].[WorkFlowEntity] ([Id])

ALTER TABLE [dbo].[WorkFlowEntityStatusMapping] CHECK CONSTRAINT [FK_WorkFlowEntityStatusMapping_WorkFlowEntity_EntityId]

ALTER TABLE [dbo].[WorkFlowEntityStatusMapping]  WITH CHECK ADD  CONSTRAINT [FK_WorkFlowEntityStatusMapping_WorkFlowStatus_StatusId] FOREIGN KEY([StatusId])
REFERENCES [dbo].[WorkFlowStatus] ([Id])

ALTER TABLE [dbo].[WorkFlowEntityStatusMapping] CHECK CONSTRAINT [FK_WorkFlowEntityStatusMapping_WorkFlowStatus_StatusId]


ALTER TABLE [dbo].[ClassRoomTimingSetAllocation]  WITH CHECK ADD  CONSTRAINT [FK_ClassRoomTimingSetAllocation_ClassRoom_ClassRoomId] FOREIGN KEY([ClassRoomId])
REFERENCES [dbo].[ClassRoom] ([Id])

ALTER TABLE [dbo].[ClassRoomTimingSetAllocation]  WITH CHECK ADD  CONSTRAINT [FK_ClassRoomTimingSetAllocation_TimingSet_TimingSetId] FOREIGN KEY([TimingSetId])
REFERENCES [dbo].[TimingSet] ([Id])

ALTER TABLE [dbo].[ClassRoomTimingSetAllocation]  WITH CHECK ADD  CONSTRAINT [FK_ClassRoomTimingSetAllocation_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


ALTER TABLE [dbo].[StudentAcademicYearSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_StudentAcademicYearSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[StudentAcademicYearSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_StudentAcademicYearSubjectMapping_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[StudentAcademicYearSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_StudentAcademicYearSectionMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[StudentAcademicYearSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_StudentAcademicYearSubjectMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])


ALTER TABLE [dbo].[AssignmentStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentStudentMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[AssignmentStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentStudentMapping_Assignment_AssignmentId] FOREIGN KEY([AssignmentId])
REFERENCES [dbo].[Assignment] ([Id])


ALTER TABLE [dbo].[AssignmentSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[AssignmentSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentSectionMapping_Assignment_AssignmentId] FOREIGN KEY([AssignmentId])
REFERENCES [dbo].[Assignment] ([Id])
