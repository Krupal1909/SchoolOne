INSERT INTO
	[dbo].[BankAccountType] (
		Name,
		Description,
		AcademicYearId,
		BranchId,
		IsDeleted,
		CreatedBy,
		CreatedOn,
		UpdatedBy,
		UpdatedOn
	)
VALUES
	(
		N'NRI Account',
		N'NRI Account',
		null,
		null,
		0,
		1,
		'2024-06-20 08:39:12.0000000',
		NULL,
		NULL
	),
	(
		N'DEMAT Account',
		N'DEMAT Account',
		null,
		null,
		0,
		1,
		'2024-06-20 08:39:12.0000000',
		NULL,
		NULL
	),
	(
		N'Fixed Deposit Account',
		N'Fixed Deposit Account',
		null,
		null,
		0,
		1,
		'2024-06-20 09:53:48.0000000',
		NULL,
		NULL
	),
	(
		N'Recurring Deposit Account',
		N'Recurring Deposit Account',
		null,
		null,
		0,
		1,
		'2024-06-20 08:39:27.0000000',
		1,
		'2024-06-20 08:40:47.0000000'
	),
	(
		N'Current Account',
		N'Current Account',
		null,
		null,
		0,
		1,
		'2024-06-20 08:39:20.0000000',
		NULL,
		NULL
	),
	(
		N'Saving Account',
		N'Saving Account',
		null,
		null,
		0,
		1,
		'2024-06-20 08:39:12.0000000',
		NULL,
		NULL
	);