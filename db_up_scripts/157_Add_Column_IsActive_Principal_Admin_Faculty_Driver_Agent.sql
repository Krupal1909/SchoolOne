SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- IsActive in Principal 
ALTER TABLE [dbo].[Principal]
ADD IsActive [bit] NOT NULL DEFAULT 1;

-- IsActive in Admin 
ALTER TABLE [dbo].[Admin]
ADD IsActive [bit] NOT NULL DEFAULT 1;

-- IsActive in Faculty 
ALTER TABLE [dbo].[Faculty]
ADD IsActive [bit] NOT NULL DEFAULT 1;

-- IsActive in Driver 
ALTER TABLE [dbo].[Driver]
ADD IsActive [bit] NOT NULL DEFAULT 1;

-- IsActive in Agent 
ALTER TABLE [dbo].[Agent]
ADD IsActive [bit] NOT NULL DEFAULT 1;