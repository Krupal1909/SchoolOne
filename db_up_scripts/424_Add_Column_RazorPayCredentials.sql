SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON

-- Add Column Type in RazorPayCredentials with NOT NULL and default 1
ALTER TABLE [dbo].[RazorPayCredentials]
ADD RazorPayCredentialType INT NOT NULL CONSTRAINT DF_RazorPayCredentialType DEFAULT 1;

