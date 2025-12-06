SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

EXEC sp_rename 'dbo.Parent.ParentFirstName', 'FirstName', 'COLUMN';
EXEC sp_rename 'dbo.Parent.ParentLastName', 'LastName', 'COLUMN';
EXEC sp_rename 'dbo.Parent.ParentGender', 'Gender', 'COLUMN';
EXEC sp_rename 'dbo.Parent.ParentEmail', 'Email', 'COLUMN';
EXEC sp_rename 'dbo.Parent.ParentMobile', 'Mobile', 'COLUMN';
