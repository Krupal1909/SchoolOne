ALTER TABLE Faculty
ADD TimingSetId [INT] NULL;

ALTER TABLE [dbo].[Faculty]  WITH CHECK ADD  CONSTRAINT [FK_Faculty_TimingSet_TimingSetId] FOREIGN KEY([TimingSetId])
REFERENCES [dbo].[TimingSet] ([Id])
