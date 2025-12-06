SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- NoticeBoardUserDetails Table

CREATE TABLE [dbo].[NoticeBoardUserDetails](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NOT NULL,
	[NoticeBoardId] [int] NOT NULL,
	[Status] [bit] NOT NULL,
	[ReadTime] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[NoticeBoardUserDetails]  WITH CHECK ADD CONSTRAINT [FK_NoticeBoardUserDetails_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[NoticeBoardUserDetails]  WITH CHECK ADD CONSTRAINT [FK_NoticeBoardUserDetails_NoticeBoard_NoticeBoardId] FOREIGN KEY([NoticeBoardId])
REFERENCES [dbo].[NoticeBoard] ([Id]);

