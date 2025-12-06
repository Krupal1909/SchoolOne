SET IDENTITY_INSERT [dbo].[Module] ON 
ALTER TABLE [dbo].[Module] DROP CONSTRAINT [FK_Module_Module_ParentId];
INSERT [dbo].[Module]  
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (20,N'Calendar',1,NULL,N'Calendar Group',0,1,1,'2025-04-09 15:46:12.1970000',1,'2025-04-09 15:47:56.3790000'),
    (21,N'Manage Category',3,587,N'Manage Category Calendar',0,1,1,'2025-04-09 15:48:37.6880000',1,'2025-04-11 13:59:16.0280000'),
    (22,N'Add',3,20,N'Add Calendar',0,0,1,'2025-04-09 15:49:18.7760000',1,'2025-04-11 13:04:31.0430000'),
    (23,N'View',3,20,N'View Calendar',0,1,1,'2025-04-09 15:50:34.3820000',1,'2025-04-11 13:04:40.2830000'),
    (24,N'Edit',3,20,N'Edit Calendar',0,0,1,'2025-04-09 15:51:01.1870000',1,'2025-04-11 13:04:49.1480000'),
    (25,N'Inquiry',1,NULL,N'Inquiry Group',0,1,1,'2025-04-09 15:52:13.1200000',NULL,NULL),
    (26,N'Admission Inquiry',2,25,N'Admission Inquiry Module',0,1,1,'2025-04-09 15:55:42.3660000',NULL,NULL),
    (27,N'Add',3,26,N'Add Admission Inquiry',0,1,1,'2025-04-09 15:56:57.7330000',NULL,NULL),
    (28,N'Edit',3,26,N'Edit Admission Inquiry',0,1,1,'2025-04-09 15:58:22.0090000',NULL,NULL),
    (29,N'View',3,26,N'View Admission Inquiry',0,1,1,'2025-04-09 15:58:46.2480000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (30,N'Delete',3,26,N'Delete Admission Inquiry',0,1,1,'2025-04-09 15:59:24.1940000',NULL,NULL),
    (31,N'Other Inquiry',2,25,N'Other Inquiry Module',0,1,1,'2025-04-09 16:01:12.3290000',NULL,NULL),
    (32,N'Add',3,31,N'Add Other Inquiry',0,1,1,'2025-04-09 16:01:52.2860000',NULL,NULL),
    (33,N'Edit',3,31,N'Edit Other Inquiry',0,1,1,'2025-04-09 16:02:20.1940000',NULL,NULL),
    (34,N'View',3,31,N'view Other Inquiry',0,1,1,'2025-04-09 16:02:44.3230000',NULL,NULL),
    (35,N'Delete',3,31,N'Delete Other Inquiry',0,1,1,'2025-04-09 16:03:16.9840000',NULL,NULL),
    (36,N'Academic',1,NULL,N'Academic Group',0,1,1,'2025-04-09 16:04:09.0770000',NULL,NULL),
    (37,N'Academic Year',2,36,N'Academic Year Module',0,1,1,'2025-04-09 16:06:39.8290000',NULL,NULL),
    (38,N'Add',3,37,N'Add Academic Year',0,1,1,'2025-04-09 16:07:13.7000000',NULL,NULL),
    (39,N'Edit',3,37,N'Edit Academic Year',0,1,1,'2025-04-09 16:07:35.1230000',NULL,NULL);
    
INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (40,N'View',3,37,N'View Academic Year',0,1,1,'2025-04-09 16:07:49.9760000',NULL,NULL),
    (41,N'Delete',3,37,N'Delete Academic Year',0,1,1,'2025-04-09 16:08:06.1850000',NULL,NULL),
    (42,N'Location',2,36,N'Location Module',0,1,1,'2025-04-09 16:08:41.6010000',NULL,NULL),
    (43,N'Add',3,42,N'Add Location',0,1,1,'2025-04-09 16:08:53.6330000',NULL,NULL),
    (44,N'Edit',3,42,N'Edit Location',0,1,1,'2025-04-09 16:09:13.1320000',NULL,NULL),
    (45,N'View',3,42,N'View Location',0,1,1,'2025-04-09 16:09:31.8370000',NULL,NULL),
    (46,N'Delete',3,42,N'Delete Location',0,1,1,'2025-04-09 16:09:44.0490000',NULL,NULL),
    (47,N'Board',2,36,N'Board Module',0,1,1,'2025-04-09 16:10:10.7070000',NULL,NULL),
    (48,N'Add',3,47,N'Add Board',0,1,1,'2025-04-09 16:10:32.4060000',NULL,NULL),
    (49,N'Edit',3,47,N'Edit Board',0,1,1,'2025-04-09 16:10:47.0530000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (50,N'View',3,47,N'View Board',0,1,1,'2025-04-09 16:11:01.3010000',1,'2025-04-09 16:11:20.8700000'),
    (51,N'Delete',3,47,N'Delete Board',0,1,1,'2025-04-09 16:11:34.4130000',NULL,NULL),
    (52,N'Schools',2,36,N'Schools Module',0,1,1,'2025-04-09 16:12:31.7860000',NULL,NULL),
    (53,N'Add',3,52,N'Add Schools',0,1,1,'2025-04-09 16:12:48.8930000',NULL,NULL),
    (54,N'Edit',3,52,N'Edit Schools',0,1,1,'2025-04-09 16:13:01.3050000',NULL,NULL),
    (55,N'View',3,52,N'View Schools',0,1,1,'2025-04-09 16:13:14.5840000',1,'2025-04-09 16:13:26.3820000'),
    (56,N'Delete',3,52,N'Delete Schools',0,1,1,'2025-04-09 16:13:41.9460000',NULL,NULL),
    (57,N'Section',2,36,N'Section Module',0,1,1,'2025-04-09 16:18:38.4150000',NULL,NULL),
    (58,N'Add',3,57,N'Add Section',0,1,1,'2025-04-09 16:19:22.2950000',NULL,NULL),
    (59,N'Edit',3,57,N'Edit Section',0,1,1,'2025-04-09 16:19:46.0640000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (60,N'View',3,57,N'View Section',0,1,1,'2025-04-09 16:20:22.3960000',1,'2025-04-09 16:21:14.5630000'),
    (61,N'Delete',3,57,N'Delete Section',0,1,1,'2025-04-09 16:22:07.9630000',NULL,NULL),
    (62,N'House',2,36,N'House Module',0,1,1,'2025-04-09 16:22:43.0360000',NULL,NULL),
    (63,N'Add',3,62,N'Add House',0,1,1,'2025-04-09 16:23:16.3330000',NULL,NULL),
    (64,N'Edit',3,62,N'Edit House',0,1,1,'2025-04-09 16:23:41.1160000',NULL,NULL),
    (65,N'View',3,62,N'View House',0,1,1,'2025-04-09 16:23:59.9300000',NULL,NULL),
    (66,N'Delete',3,62,N'Delete House',0,1,1,'2025-04-09 16:24:14.2220000',NULL,NULL),
    (67,N'Subjects',2,36,N'Subjects Module',0,1,1,'2025-04-09 16:25:11.8460000',NULL,NULL),
    (68,N'Add',3,67,N'Add  Subjects',0,1,1,'2025-04-09 16:25:45.2760000',NULL,NULL),
    (69,N'Edit',3,67,N'Edit Subjects',0,1,1,'2025-04-09 16:26:07.0090000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (70,N'View',3,67,N'View Subjects',0,1,1,'2025-04-09 16:27:03.8840000',NULL,NULL),
    (71,N'Delete',3,67,N'Delete Subjects',0,1,1,'2025-04-09 16:27:27.6480000',NULL,NULL),
    (72,N'Classes',2,36,N'Classes Module',0,1,1,'2025-04-09 16:28:13.5260000',NULL,NULL),
    (73,N'Add',3,72,N'Add Classes',0,1,1,'2025-04-09 16:28:56.7840000',NULL,NULL),
    (74,N'Edit',3,72,N'Edit Classes',0,1,1,'2025-04-09 16:29:19.0820000',NULL,NULL),
    (75,N'View',3,72,N'View Classes',0,1,1,'2025-04-09 16:30:01.8740000',1,'2025-04-09 16:30:24.6990000'),
    (76,N'Delete',3,72,N'Delete Classes',0,1,1,'2025-04-09 16:30:46.4680000',NULL,NULL),
    (77,N'Class Rooms',2,36,N'Class Rooms Module',0,1,1,'2025-04-09 16:32:59.7990000',NULL,NULL),
    (78,N'Add',3,77,N'Add Class Rooms',0,1,1,'2025-04-09 16:33:20.7830000',NULL,NULL),
    (79,N'Edit',3,77,N'Edit Class Rooms',0,1,1,'2025-04-09 16:33:41.8530000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (80,N'View',3,77,N'View Class Rooms',0,1,1,'2025-04-09 16:34:00.6000000',NULL,NULL),
    (81,N'Delete',3,77,N'Delete Class Rooms',0,1,1,'2025-04-09 16:34:26.2670000',NULL,NULL),
    (82,N'TimeTable',2,36,N'TimeTable Group',0,1,1,'2025-04-09 16:37:24.4650000',1,'2025-04-11 09:59:25.9370000'),
    (83,N'Timing Set',2,82,N'Timing Set Module Of TimeTable',0,1,1,'2025-04-09 16:38:14.0260000',NULL,NULL),
    (84,N'Add',3,83,N'Add Time Set',0,1,1,'2025-04-09 16:39:23.9320000',NULL,NULL),
    (85,N'Edit',3,83,N'Edit Time Set',0,1,1,'2025-04-09 16:39:49.8740000',NULL,NULL),
    (86,N'View',3,83,N'View Time Set',0,1,1,'2025-04-09 16:40:19.1000000',1,'2025-04-09 16:40:51.0200000'),
    (87,N'Delete',3,83,N'Delete Time Set',0,1,1,'2025-04-09 16:41:26.7890000',NULL,NULL),
    (88,N'Timetable',2,82,N'Timetable Module',0,1,1,'2025-04-09 16:42:22.4390000',NULL,NULL),
    (89,N'Add',3,88,N'Add Timetable',0,1,1,'2025-04-09 16:44:01.6670000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (90,N'Edit',3,88,N'Edit Timetable',0,1,1,'2025-04-09 16:44:21.6000000',NULL,NULL),
    (91,N'View',3,88,N'View Timetable',0,1,1,'2025-04-09 16:44:35.2990000',NULL,NULL),
    (92,N'Delete',3,88,N'Delete Timetable',0,1,1,'2025-04-09 16:44:53.0730000',NULL,NULL),
    (93,N'View Timetable',2,82,N'View Timetable Module',0,1,1,'2025-04-09 16:46:28.9430000',1,'2025-04-09 16:59:45.1040000'),
    (94,N'View',3,93,N'View Timetable',0,1,1,'2025-04-09 16:54:30.6540000',NULL,NULL),
    (95,N'Timetable (Faculty View)',2,82,N'Timetable (Faculty View) Module',0,1,1,'2025-04-09 16:56:02.4150000',1,'2025-04-09 16:59:15.6360000'),
    (96,N'View',3,95,N'View Timetable (Faculty View)',0,1,1,'2025-04-09 16:57:15.9600000',NULL,NULL),
    (97,N'Timetable Upload',2,82,N'Timetable Upload Module',0,1,1,'2025-04-09 16:58:49.8570000',NULL,NULL),
    (98,N'Add',3,97,N'Add Timetable Upload',0,1,1,'2025-04-09 17:00:10.4540000',NULL,NULL),
    (99,N'Edit',3,97,N'Edit Timetable Upload',0,1,1,'2025-04-09 17:00:33.2810000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (100,N'View',3,97,N'View Timetable Upload',0,1,1,'2025-04-09 17:01:10.7670000',NULL,NULL),
    (101,N'Delete',3,97,N'Delete Timetable Upload',0,1,1,'2025-04-09 17:02:05.6180000',NULL,NULL),
    (102,N'Syllabus',2,36,N'Syllabus Module',0,1,1,'2025-04-09 17:04:46.0630000',NULL,NULL),
    (103,N'Add',3,102,N'Add Syllabus',0,1,1,'2025-04-09 17:10:30.0910000',NULL,NULL),
    (104,N'Edit',3,102,N'Edit Syllabus',0,1,1,'2025-04-09 17:10:54.6650000',NULL,NULL),
    (105,N'View',3,102,N'View Syllabus',0,1,1,'2025-04-09 17:11:19.2820000',NULL,NULL),
    (106,N'Delete',3,102,N'Delete Syllabus',0,1,1,'2025-04-09 17:11:42.5800000',NULL,NULL),
    (107,N'Study Material',2,36,N'Study Material Module',0,1,1,'2025-04-09 17:17:24.4290000',NULL,NULL),
    (108,N'Add',3,107,N'Add Study Material',0,1,1,'2025-04-09 17:17:43.0030000',NULL,NULL),
    (109,N'Edit',3,107,N'Edit Study Material',0,1,1,'2025-04-09 17:18:29.9450000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (110,N'View',3,107,N'View Study Material',0,1,1,'2025-04-09 17:18:55.0090000',NULL,NULL),
    (111,N'Delete',3,107,N'Delete Study Material',0,1,1,'2025-04-09 17:19:16.2580000',NULL,NULL),
    (112,N'Assignments',2,36,N'Assignments Module',0,1,1,'2025-04-09 17:20:36.9140000',NULL,NULL),
    (113,N'Add',3,112,N'Add Assignments',0,1,1,'2025-04-09 17:22:27.5030000',NULL,NULL),
    (114,N'Edit',3,112,N'Edit Assignments',0,1,1,'2025-04-09 17:22:49.4890000',NULL,NULL),
    (115,N'View',3,112,N'View Assignments',0,1,1,'2025-04-09 17:23:03.4390000',NULL,NULL),
    (116,N'Delete',3,112,N'Delete Assignments',0,1,1,'2025-04-09 17:23:18.5500000',NULL,NULL),
    (117,N'Assignments Remarks',2,36,N'Assignments Remarks Module',0,1,1,'2025-04-09 17:24:56.9360000',NULL,NULL),
    (118,N'Add',3,117,N'Add Assignments Remarks',0,1,1,'2025-04-09 17:30:37.2050000',NULL,NULL),
    (119,N'Grades',2,36,N'Grades Module',0,1,1,'2025-04-09 17:31:21.2290000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (120,N'Add',3,119,N'Add Grades',0,1,1,'2025-04-09 17:31:44.0130000',NULL,NULL),
    (121,N'Edit',3,119,N'Edit Grades',0,1,1,'2025-04-09 17:32:01.9750000',NULL,NULL),
    (122,N'View',3,119,N'View Grades',0,1,1,'2025-04-09 17:32:33.9870000',NULL,NULL),
    (123,N'Delete',3,119,N'Delete Grades',0,1,1,'2025-04-09 17:34:00.3230000',NULL,NULL),
    (124,N' Exams',2,36,N'Exams Module',0,1,1,'2025-04-09 17:35:43.2200000',NULL,NULL),
    (125,N'Add',3,124,N'Add Exams',0,1,1,'2025-04-09 17:36:07.9350000',NULL,NULL),
    (126,N'Edit',3,124,N'Edit Exams',0,1,1,'2025-04-09 17:36:27.1060000',NULL,NULL),
    (127,N'Delete',3,124,N'Delete Exams',0,1,1,'2025-04-09 17:36:46.5820000',NULL,NULL),
    (128,N'View',3,124,N'View Exams',0,1,1,'2025-04-09 17:37:10.4270000',NULL,NULL),
    (129,N' Marks',2,36,N'Marks Module',0,1,1,'2025-04-09 17:40:55.3620000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (130,N'Add',3,129,N'Add Marks',0,1,1,'2025-04-09 17:47:20.9700000',NULL,NULL),
    (131,N'Edit',3,129,N'Edit Marks',0,1,1,'2025-04-09 17:47:37.2010000',NULL,NULL),
    (132,N'Delete',3,129,N'Delete Marks',0,1,1,'2025-04-09 17:48:05.9610000',NULL,NULL),
    (133,N'View',3,129,N'View Marks',0,1,1,'2025-04-09 17:48:36.4540000',NULL,NULL),
    (134,N'Report Card',2,36,N'Report Card Module',0,1,1,'2025-04-09 17:49:37.2180000',NULL,NULL),
    (135,N'Add',3,134,N'Add Report Card',0,1,1,'2025-04-09 17:49:53.5770000',NULL,NULL),
    (136,N'Edit',3,134,N'Edit Report Card',0,1,1,'2025-04-09 17:50:09.7470000',NULL,NULL),
    (137,N'Delete',3,134,N'Delete Report Card',0,1,1,'2025-04-09 17:50:21.6600000',NULL,NULL),
    (138,N'View',3,134,N'View Report Card',0,1,1,'2025-04-09 17:50:36.4480000',NULL,NULL),
    (139,N'Report Card History',2,36,N'Report Card History Module',0,1,1,'2025-04-09 17:53:40.7340000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (140,N'View',3,139,N'View Report Card History',0,1,1,'2025-04-09 17:56:17.6660000',NULL,NULL),
    (141,N'Admit Card',2,36,N'Admit Card Module',0,1,1,'2025-04-09 17:58:33.0260000',NULL,NULL),
    (142,N'Add',3,141,N'Add Admit Card',0,1,1,'2025-04-09 17:58:48.9350000',NULL,NULL),
    (143,N'Edit',3,141,N'Edit Admit Card',0,1,1,'2025-04-09 17:59:04.3800000',NULL,NULL),
    (144,N'View',3,141,N'View Admit Card',0,1,1,'2025-04-09 17:59:17.0970000',NULL,NULL),
    (145,N'Delete',3,141,N'Delete Admit Card',0,1,1,'2025-04-09 17:59:29.7540000',NULL,NULL),
    (146,N'Student Assessment',2,36,N'Student Assessment Module',0,1,1,'2025-04-09 18:01:41.6770000',NULL,NULL),
    (147,N'Add',3,146,N'Add Student Assessment',0,0,1,'2025-04-09 18:03:06.4180000',NULL,NULL),
    (148,N'Edit',3,146,N'Edit Student Assessment',0,0,1,'2025-04-09 18:03:35.5420000',1,'2025-04-09 18:04:13.5410000'),
    (149,N'View',3,146,N'View Student Assessment',0,1,1,'2025-04-09 18:09:15.5880000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (150,N'Delete',3,146,N'Delete Student Assessment',0,0,1,'2025-04-09 18:17:09.2600000',NULL,NULL),
    (151,N'Move students',2,36,N'Move students Module',0,1,1,'2025-04-09 18:18:46.9610000',NULL,NULL),
    (152,N'Add',3,151,N'Add Move students',0,0,1,'2025-04-09 18:19:39.6760000',NULL,NULL),
    (153,N'Edit',3,151,N'Edit Move students',0,0,1,'2025-04-09 18:20:36.2280000',NULL,NULL),
    (154,N'View',3,151,N'View Move students',0,1,1,'2025-04-09 18:20:56.7960000',NULL,NULL),
    (155,N'Delete',3,151,N'Delete Move students',0,0,1,'2025-04-09 18:25:45.9430000',NULL,NULL),
    (156,N'Emergency Number',2,36,N'Emergency Number Module',0,1,1,'2025-04-09 18:26:24.6100000',NULL,NULL),
    (157,N'Add',3,156,N'Add Emergency Number',0,1,1,'2025-04-09 18:27:30.8310000',NULL,NULL),
    (158,N'Edit',3,156,N'Edit Emergency Number',0,1,1,'2025-04-09 18:27:42.2630000',NULL,NULL),
    (159,N'Delete',3,156,N'Delete Emergency Number',0,1,1,'2025-04-09 18:27:54.3130000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (160,N'View',3,156,N'View Emergency Number',0,1,1,'2025-04-09 18:28:06.7360000',NULL,NULL),
    (161,N'Super Star',2,36,N'Super Star Module',0,1,1,'2025-04-09 18:28:43.6610000',NULL,NULL),
    (162,N'Add',3,161,N'Add Super Star',0,1,1,'2025-04-09 18:29:01.7810000',NULL,NULL),
    (163,N'Edit',3,161,N'Edit Super Star',0,1,1,'2025-04-09 18:29:24.1580000',NULL,NULL),
    (164,N'View',3,161,N'View Super Star',0,1,1,'2025-04-09 18:29:37.7970000',1,'2025-04-09 19:02:00.3990000'),
    (165,N'Delete',3,161,N'Delete Super Star',0,1,1,'2025-04-09 18:29:53.6390000',NULL,NULL),
    (166,N'LMS',1,NULL,N'LMS Group',0,1,1,'2025-04-09 18:30:30.7010000',NULL,NULL),
    (167,N'Course',2,166,N'Course Module',0,1,1,'2025-04-09 18:31:01.8840000',NULL,NULL),
    (168,N'Add',3,167,N'Add Course',0,1,1,'2025-04-09 18:31:20.5850000',NULL,NULL),
    (169,N'Edit',3,167,N'Edit Course',0,1,1,'2025-04-09 18:31:49.7820000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (170,N'Delete',3,167,N'Delete Course',0,1,1,'2025-04-09 18:32:17.9030000',NULL,NULL),
    (171,N'View',3,167,N'View Course',0,1,1,'2025-04-09 18:32:40.1820000',NULL,NULL),
    (172,N'My Course',2,166,N'My Course Module',0,1,1,'2025-04-09 18:33:18.7580000',NULL,NULL),
    (173,N'View',3,172,N'View My Course',0,1,1,'2025-04-09 19:06:33.2520000',NULL,NULL),
    (174,N'Gallery',1,NULL,N'Gallery Group',0,1,1,'2025-04-09 19:11:23.4930000',NULL,NULL),
    (175,N'App Banner',2,174,N'App Banner Module',0,1,1,'2025-04-09 19:14:23.8500000',NULL,NULL),
    (176,N'Add',3,175,N'Add App Banner',0,1,1,'2025-04-09 19:15:25.8150000',NULL,NULL),
    (177,N'Edit',3,175,N'Edit App Banner',0,1,1,'2025-04-09 19:16:01.2950000',NULL,NULL),
    (178,N'Delete',3,175,N'Delete App Banner',0,1,1,'2025-04-09 19:16:24.8210000',NULL,NULL),
    (179,N'View',3,175,N'View App Banner',0,1,1,'2025-04-09 19:19:44.4240000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (180,N'Timeline',2,174,N'Timeline Module',0,1,1,'2025-04-10 09:43:11.6180000',NULL,NULL),
    (181,N'Add',3,180,N'Add Timeline',0,1,1,'2025-04-10 09:43:57.4270000',NULL,NULL),
    (182,N'Edit',3,180,N'Edit Timeline',0,1,1,'2025-04-10 09:44:13.6730000',NULL,NULL),
    (183,N'View',3,180,N'View Timeline',0,1,1,'2025-04-10 09:44:33.3320000',NULL,NULL),
    (184,N'Delete',3,180,N'Delete Timeline',0,1,1,'2025-04-10 09:44:48.9890000',NULL,NULL),
    (185,N'Photo Album',2,174,N'Photo Album Module',0,1,1,'2025-04-10 09:45:19.2790000',NULL,NULL),
    (186,N'Add',3,185,N'Add Photo Album',0,1,1,'2025-04-10 09:45:34.5160000',NULL,NULL),
    (187,N'Edit',3,185,N'Edit Photo Album',0,1,1,'2025-04-10 09:45:49.3230000',NULL,NULL),
    (188,N'View',3,185,N'View Photo Album',0,1,1,'2025-04-10 09:46:05.2500000',NULL,NULL),
    (189,N'Delete',3,185,N'Delete Photo Album',0,1,1,'2025-04-10 09:46:20.0370000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (190,N'Image Template',2,174,N'Image Template Module',0,1,1,'2025-04-10 09:46:58.3690000',NULL,NULL),
    (191,N'Add',3,190,N'Add Image Template',0,1,1,'2025-04-10 09:55:02.6390000',NULL,NULL),
    (192,N'Edit',3,190,N'Edit Image Template',0,1,1,'2025-04-10 09:55:17.6160000',NULL,NULL),
    (193,N'View',3,190,N'View Image Template',0,1,1,'2025-04-10 09:55:34.8830000',NULL,NULL),
    (194,N'Delete',3,190,N'Delete Image Template',0,1,1,'2025-04-10 09:55:48.6020000',NULL,NULL),
    (195,N'Users',1,NULL,N'Users Group',0,1,1,'2025-04-10 09:59:34.7810000',NULL,NULL),
    (196,N'Principals',2,195,N'Principals Module',0,1,1,'2025-04-10 10:00:15.1760000',NULL,NULL),
    (197,N'Add',3,196,N'Add Principals',0,1,1,'2025-04-10 10:00:29.9600000',NULL,NULL),
    (198,N'Edit',3,196,N'Edit Principals',0,1,1,'2025-04-10 10:00:49.7730000',NULL,NULL),
    (199,N'View',3,196,N'View Principals',0,1,1,'2025-04-10 10:01:12.0750000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (200,N'Delete',3,196,N'Delete Principals',0,1,1,'2025-04-10 10:01:36.6050000',NULL,NULL),
    (201,N' Admin And Management',2,195,N'Admin And Management Group',0,1,1,'2025-04-10 10:02:10.2470000',NULL,NULL),
    (202,N'Add',3,201,N'Add  Admin And Management',0,1,1,'2025-04-10 10:02:40.2800000',NULL,NULL),
    (203,N'Edit',3,201,N'Edit Admin And Management',0,1,1,'2025-04-10 10:02:53.8100000',NULL,NULL),
    (204,N'View',3,201,N'View Admin And Management',0,1,1,'2025-04-10 10:03:12.6200000',1,'2025-04-10 10:03:28.1050000'),
    (205,N'Delete',3,201,N'Delete Admin And Management',0,1,1,'2025-04-10 10:04:06.2040000',NULL,NULL),
    (206,N'Faculties',2,195,N'Faculties Module',0,1,1,'2025-04-10 10:04:37.1030000',NULL,NULL),
    (207,N'Add',3,206,N'Add Faculties',0,1,1,'2025-04-10 10:04:52.1600000',NULL,NULL),
    (208,N'Edit',3,206,N'Edit Faculties',0,1,1,'2025-04-10 10:05:07.5120000',NULL,NULL),
    (209,N'View',3,206,N'View Faculties',0,1,1,'2025-04-10 10:05:25.4180000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (210,N'Delete',3,206,N'Delete Faculties',0,1,1,'2025-04-10 10:05:42.2650000',NULL,NULL),
    (211,N'Students',2,195,N'Students Module',0,1,1,'2025-04-10 10:06:11.5710000',NULL,NULL),
    (212,N'Add',3,211,N'Add Students',0,1,1,'2025-04-10 10:06:34.9260000',NULL,NULL),
    (213,N'Edit',3,211,N'Edit Students',0,1,1,'2025-04-10 10:06:47.8740000',NULL,NULL),
    (214,N'View',3,211,N'View Students',0,1,1,'2025-04-10 10:07:15.0380000',NULL,NULL),
    (215,N'Delete',3,211,N'Delete Students',0,1,1,'2025-04-10 10:07:39.7220000',NULL,NULL),
    (216,N' Parents',2,195,N'Parents Module',0,1,1,'2025-04-10 10:08:53.1760000',NULL,NULL),
    (217,N'View',3,216,N'View Parents',0,1,1,'2025-04-10 10:09:16.5260000',NULL,NULL),
    (218,N'Drivers',2,195,N'Drivers Module',0,1,1,'2025-04-10 10:09:49.6460000',NULL,NULL),
    (219,N'Add',3,218,N'Add Drivers',0,1,1,'2025-04-10 10:10:05.4140000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (220,N'Edit',3,218,N'Edit Drivers',0,1,1,'2025-04-10 10:10:28.9480000',NULL,NULL),
    (221,N'View',3,218,N'View Drivers',0,1,1,'2025-04-10 10:10:57.1950000',1,'2025-04-10 10:11:15.1870000'),
    (222,N'Delete',3,218,N'Delete Drivers',0,1,1,'2025-04-10 10:11:41.1870000',NULL,NULL),
    (223,N'Agents',2,195,N'Agents Module',0,1,1,'2025-04-10 10:12:19.7270000',NULL,NULL),
    (224,N'Add',3,223,N'Add Agents',0,1,1,'2025-04-10 10:12:37.3950000',NULL,NULL),
    (225,N'Edit',3,223,N'Edit Agents',0,1,1,'2025-04-10 10:12:55.5980000',NULL,NULL),
    (226,N'View',3,223,N'View Agents',0,1,1,'2025-04-10 10:13:29.6960000',1,'2025-04-10 10:13:49.8880000'),
    (227,N'Delete',3,223,N'Delete Agents',0,1,1,'2025-04-10 10:14:46.8680000',NULL,NULL),
    (228,N'Attendance',1,NULL,N'Attendance Group',0,1,1,'2025-04-10 10:15:35.6740000',NULL,NULL),
    (229,N'Manual Attendance',2,228,N'Manual Attendance Module',0,1,1,'2025-04-10 10:16:09.2970000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (230,N'Add',3,229,N'Add Manual Attendance',0,1,1,'2025-04-10 10:16:51.3960000',NULL,NULL),
    (231,N'Edit',3,229,N'Edit Manual Attendance',0,1,1,'2025-04-10 10:17:06.0160000',NULL,NULL),
    (232,N'View',3,229,N'View Manual Attendance',0,1,1,'2025-04-10 10:17:21.4630000',NULL,NULL),
    (233,N'Delete',3,229,N'Delete Manual Attendance',0,1,1,'2025-04-10 10:17:36.4550000',NULL,NULL),
    (234,N'My Leaves',2,228,N'My Leaves Module',0,1,1,'2025-04-10 10:19:40.8430000',NULL,NULL),
    (235,N'Add',3,234,N'Add My Leaves',0,1,1,'2025-04-10 10:20:03.8700000',NULL,NULL),
    (236,N'Edit',3,234,N'Edit My Leaves',0,1,1,'2025-04-10 10:20:21.0960000',NULL,NULL),
    (237,N'Delete',3,234,N'Delete My Leaves',0,1,1,'2025-04-10 10:20:36.6440000',NULL,NULL),
    (238,N'View',3,234,N'View My Leaves',0,1,1,'2025-04-10 10:20:50.9330000',NULL,NULL),
    (239,N'Leave Approval',2,228,N'Leave Approval Module',0,1,1,'2025-04-10 10:22:59.2720000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (240,N'Approval And Reject',3,239,N'Approval And Reject Leave Approval',0,1,1,'2025-04-10 10:24:02.3300000',NULL,NULL),
    (241,N'Holiday',2,228,N'Holiday Module',0,1,1,'2025-04-10 10:24:40.5040000',NULL,NULL),
    (242,N'Add',3,241,N'Add Holiday',0,1,1,'2025-04-10 10:24:56.9560000',NULL,NULL),
    (243,N'Edit',3,241,N'Edit Holiday',0,1,1,'2025-04-10 10:25:10.4400000',NULL,NULL),
    (244,N'View',3,241,N'View Holiday',0,1,1,'2025-04-10 10:25:23.2180000',NULL,NULL),
    (245,N'Delete',3,241,N'Delete Holiday',0,1,1,'2025-04-10 10:25:34.6860000',NULL,NULL),
    (246,N'Fees',1,NULL,N'Fees Group',0,1,1,'2025-04-10 10:26:06.0810000',NULL,NULL),
    (247,N'Discounts',2,246,N'Discounts Module',0,1,1,'2025-04-10 10:26:49.9870000',NULL,NULL),
    (248,N'Add',3,247,N'Add Discounts',0,1,1,'2025-04-10 10:27:40.6590000',NULL,NULL),
    (249,N'Edit',3,247,N'Edit Discounts',0,1,1,'2025-04-10 10:28:04.4310000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (250,N'Delete',3,247,N'Delete Discounts',0,1,1,'2025-04-10 10:28:23.7250000',NULL,NULL),
    (251,N'View',3,247,N'View Discounts',0,1,1,'2025-04-10 10:28:43.5450000',NULL,NULL),
    (252,N'Fees',2,246,N'Fees Module',0,1,1,'2025-04-10 10:31:54.3700000',NULL,NULL),
    (253,N'Add',3,252,N'Add Fees',0,1,1,'2025-04-10 10:33:09.7670000',NULL,NULL),
    (254,N'Delete',3,252,N'Delete Fees',0,1,1,'2025-04-10 10:33:24.7290000',NULL,NULL),
    (255,N'Banks',2,246,N'Banks Module',0,1,1,'2025-04-10 10:34:15.3670000',NULL,NULL),
    (256,N'Add',3,255,N'Add Banks',0,1,1,'2025-04-10 10:34:34.6980000',NULL,NULL),
    (257,N'Edit',3,255,N'Edit Banks',0,1,1,'2025-04-10 10:34:53.8240000',NULL,NULL),
    (258,N'Delete',3,255,N'Delete Banks',0,1,1,'2025-04-10 10:35:09.6970000',NULL,NULL),
    (259,N'View',3,255,N'View Banks',0,1,1,'2025-04-10 10:35:26.1090000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (260,N' Pay Fees',2,246,N'Pay Fees Module',0,1,1,'2025-04-10 10:40:41.8140000',NULL,NULL),
    (261,N'Redirect To Exam Paper',2,124,N'Redirect To Exam Paper For Exams',0,1,1,'2025-04-10 10:56:18.1480000',1,'2025-04-14 15:13:39.3740000'),
    (262,N'Pay Fees',3,260,N'Pay Fees',0,1,1,'2025-04-10 11:10:37.4690000',NULL,NULL),
    (263,N'Convert to manual fees',3,260,N'Convert to manual fees',0,1,1,'2025-04-10 11:11:18.3130000',NULL,NULL),
    (264,N'Fees Challan',2,246,N'Fees Challan Module',0,1,1,'2025-04-10 11:11:59.2740000',NULL,NULL),
    (265,N'View',3,264,N'View Fees Challan',0,1,1,'2025-04-10 11:17:10.2520000',NULL,NULL),
    (266,N'Download Fees Challan',3,264,N'Download Fees Challan',0,1,1,'2025-04-10 11:17:56.7500000',NULL,NULL),
    (267,N'Transaction',1,NULL,N'Transaction Group',0,1,1,'2025-04-10 11:25:15.3150000',NULL,NULL),
    (268,N'Expenses',2,267,N'Expenses Module',0,1,1,'2025-04-10 11:25:53.5810000',NULL,NULL),
    (269,N'Add',3,268,N'Add Expenses',0,1,1,'2025-04-10 11:28:17.8300000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (270,N'Edit',3,268,N'Edit Expenses',0,1,1,'2025-04-10 11:28:45.8500000',NULL,NULL),
    (271,N'Delete',3,268,N'Delete Expenses',0,1,1,'2025-04-10 11:29:00.9970000',NULL,NULL),
    (272,N'View',3,268,N'View Expenses',0,1,1,'2025-04-10 11:29:15.9370000',NULL,NULL),
    (273,N'Income',2,267,N'Income Module',0,1,1,'2025-04-10 11:31:19.8640000',NULL,NULL),
    (274,N'Add',3,273,N'Add Income',0,1,1,'2025-04-10 11:31:30.9180000',NULL,NULL),
    (275,N'Edit',3,273,N'Edit Income',0,1,1,'2025-04-10 11:31:48.5250000',NULL,NULL),
    (276,N'Delete',3,273,N'Delete Income',0,1,1,'2025-04-10 11:32:06.9980000',NULL,NULL),
    (277,N'View',3,273,N'View Income',0,1,1,'2025-04-10 11:39:48.5700000',NULL,NULL),
    (278,N'Add Cource Topic',2,167,N'Add Topic In Course',0,1,1,'2025-04-10 11:40:25.7460000',1,'2025-04-11 10:27:41.7280000'),
    (279,N'Course Analytics',2,167,N'Course Analytics Module',0,1,1,'2025-04-10 11:43:02.2800000',1,'2025-04-11 12:01:02.1000000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (280,N'View Course Analytics',3,279,N'View Course Analytics',0,1,1,'2025-04-10 11:48:16.0400000',1,'2025-04-11 12:01:40.0980000'),
    (281,N'Add Study Material',2,167,N'Add Study Material Module',0,1,1,'2025-04-10 11:50:21.2980000',1,'2025-04-11 10:33:37.1540000'),
    (282,N'Upload New Material',3,281,N'Upload New Material For Add Study Material',0,1,1,'2025-04-10 11:54:16.4920000',1,'2025-04-11 10:33:26.1670000'),
    (283,N'Edit Course Material',3,281,N'Edit Course Material For Add Study material',0,1,1,'2025-04-10 11:57:08.5190000',1,'2025-04-11 10:34:38.8640000'),
    (284,N'Delete Course Material',3,281,N'Delete Course Material For Add Study material',0,1,1,'2025-04-10 11:59:06.7150000',1,'2025-04-11 10:34:48.3930000'),
    (285,N'View Course Material',3,281,N'View Course Material For Add Study material',0,1,1,'2025-04-10 11:59:34.7590000',1,'2025-04-11 10:35:01.7530000'),
    (286,N'View Course',2,167,N'View Course For Course',0,1,1,'2025-04-10 12:03:14.2070000',1,'2025-04-11 10:36:47.5630000'),
    (287,N'Faq',2,167,N'Faq Cource',0,1,1,'2025-04-10 12:04:03.4530000',NULL,NULL),
    (288,N'Add',3,287,N'Add Faq',0,1,1,'2025-04-10 12:04:28.3670000',NULL,NULL),
    (289,N'Edit',3,287,N'Edit Faq',0,1,1,'2025-04-10 12:04:45.6030000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (290,N'View',3,287,N'View Faq',0,1,1,'2025-04-10 12:05:03.4400000',NULL,NULL),
    (291,N'Delete',3,287,N'Delete Faq',0,1,1,'2025-04-10 12:05:36.1550000',NULL,NULL),
    (292,N'Transportation',1,NULL,N'Transportation Group',0,1,1,'2025-04-10 12:16:52.2390000',1,'2025-04-10 12:18:54.0260000'),
    (293,N'Redirect To Timing Slot',2,83,N'Redirect To Timing Slot',0,1,1,'2025-04-10 12:53:42.7640000',1,'2025-04-14 11:02:28.3820000'),
    (294,N'Print TimeTable',3,93,N'Print TimeTable',0,1,1,'2025-04-10 13:09:58.0180000',NULL,NULL),
    (295,N'Redirect To Grade Range',2,119,N'Redirect To Grade Range',0,1,1,'2025-04-10 13:13:42.4920000',1,'2025-04-14 14:52:03.6150000'),
    (296,N'Buses',2,292,N'Buses Module',0,1,1,'2025-04-10 13:35:41.7140000',NULL,NULL),
    (297,N'Add',3,296,N'Add Buses',0,1,1,'2025-04-10 13:35:53.4100000',NULL,NULL),
    (298,N'Edit',3,296,N'Edit Buses',0,1,1,'2025-04-10 13:36:06.4180000',NULL,NULL),
    (299,N'View',3,296,N'View Buses',0,1,1,'2025-04-10 13:36:18.6150000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (300,N'Delete',3,296,N'Delete Buses',0,1,1,'2025-04-10 13:36:32.8150000',NULL,NULL),
    (301,N'Stops',2,292,N'Stops Module',0,1,1,'2025-04-10 13:37:05.3990000',NULL,NULL),
    (302,N'Add',3,301,N'Add Stops',0,1,1,'2025-04-10 13:37:18.2470000',NULL,NULL),
    (303,N'Edit',3,301,N'Edit Stops',0,1,1,'2025-04-10 13:37:33.9110000',NULL,NULL),
    (304,N'Delete',3,301,N'Delete Stops',0,1,1,'2025-04-10 13:37:50.9880000',NULL,NULL),
    (305,N'View',3,301,N'View Stops',0,1,1,'2025-04-10 13:38:03.6600000',NULL,NULL),
    (306,N'Transportation Fee',2,292,N'Transportation Fee Module',0,1,1,'2025-04-10 13:48:13.0790000',1,'2025-04-10 13:48:21.3640000'),
    (307,N'Add',3,306,N'Add Transportation Fee',0,1,1,'2025-04-10 13:49:10.2510000',NULL,NULL),
    (308,N'Edit',3,306,N'Edit Transportation Fee',0,1,1,'2025-04-10 13:49:23.5160000',NULL,NULL),
    (309,N'View',3,306,N'View Transportation Fee',0,1,1,'2025-04-10 13:49:57.0880000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (310,N'Delete',3,306,N'Delete Transportation Fee',0,1,1,'2025-04-10 13:50:16.0530000',1,'2025-04-10 13:50:34.5160000'),
    (311,N'Transportation Settings',2,306,N'Transportation Settings Of Transportation Fee',0,1,1,'2025-04-10 13:51:17.2490000',1,'2025-04-15 11:16:29.2530000'),
    (312,N'Receipt Config',2,306,N'Receipt Config Of Transportation Fee',0,1,1,'2025-04-10 13:52:20.0230000',1,'2025-04-15 11:15:35.8620000'),
    (313,N'Activities',1,NULL,N'Activities Group',0,1,1,'2025-04-10 13:52:47.2410000',NULL,NULL),
    (314,N'Activity Function',2,313,N'Activity Function Module',0,1,1,'2025-04-10 13:53:34.7560000',NULL,NULL),
    (315,N'Add',3,314,N'Add Activity Function',0,1,1,'2025-04-10 13:53:46.5090000',NULL,NULL),
    (316,N'Edit',3,314,N'Edit Activity Function',0,1,1,'2025-04-10 13:54:03.3530000',NULL,NULL),
    (317,N'View',3,314,N'View Activity Function',0,1,1,'2025-04-10 13:54:19.0110000',NULL,NULL),
    (318,N'Delete',3,314,N'Delete Activity Function',0,1,1,'2025-04-10 13:54:34.4690000',NULL,NULL),
    (319,N'Activity Types',2,314,N'Activity Types Of Activity Function',0,1,1,'2025-04-10 13:55:26.5120000',1,'2025-04-11 17:53:18.2890000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (320,N'PTM',2,313,N'PTM Module',0,1,1,'2025-04-10 13:55:51.7940000',NULL,NULL),
    (321,N'Add',3,320,N'Add PTM',0,1,1,'2025-04-10 13:56:08.8090000',NULL,NULL),
    (322,N'Edit',3,320,N'Edit PTM',0,1,1,'2025-04-10 13:56:23.4740000',NULL,NULL),
    (323,N'View',3,320,N'View PTM',0,1,1,'2025-04-10 13:56:39.9500000',NULL,NULL),
    (324,N'Delete',3,320,N'Delete PTM',0,1,1,'2025-04-10 13:56:53.1620000',NULL,NULL),
    (325,N'Canteen',1,NULL,N'Canteen Group',0,1,1,'2025-04-10 13:57:40.7630000',NULL,NULL),
    (326,N'Menu',2,325,N' Menu Module',0,1,1,'2025-04-10 14:43:00.8430000',NULL,NULL),
    (327,N'Add',3,326,N'Add Menu',0,1,1,'2025-04-10 14:43:47.2530000',NULL,NULL),
    (328,N'Edit',3,326,N'Edit Menu',0,1,1,'2025-04-10 14:43:59.4060000',NULL,NULL),
    (329,N'View',3,326,N'View Menu',0,1,1,'2025-04-10 14:44:11.8460000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (330,N'Delete',3,326,N'Delete Menu',0,1,1,'2025-04-10 14:44:24.5830000',NULL,NULL),
    (331,N'RazorPay Setting',2,326,N'RazorPay Setting For Canteen Menu',0,1,1,'2025-04-10 14:45:22.8110000',1,'2025-04-11 17:58:33.6220000'),
    (332,N'Orders',2,325,N'Orders Menu',0,1,1,'2025-04-10 14:46:07.9790000',NULL,NULL),
    (333,N'View',3,332,N'View Orders',0,1,1,'2025-04-10 14:46:28.7900000',NULL,NULL),
    (334,N'Canteen Orders',2,325,N'Canteen Orders Menu',0,1,1,'2025-04-10 14:46:54.4330000',NULL,NULL),
    (335,N'View',3,334,N'View Canteen Orders',0,1,1,'2025-04-10 14:48:49.8240000',NULL,NULL),
    (336,N'Attendance',3,334,N'Attendance Canteen Orders',0,1,1,'2025-04-10 14:49:12.3700000',NULL,NULL),
    (337,N'Library',1,NULL,N'Library Group',0,1,1,'2025-04-10 14:49:45.4290000',NULL,NULL),
    (338,N'Books',2,337,N'Books Module',0,1,1,'2025-04-10 14:50:08.6190000',NULL,NULL),
    (339,N'Add',3,338,N'Add Books',0,1,1,'2025-04-10 14:50:33.9150000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (340,N'Edit',3,338,N'Edit Books',0,1,1,'2025-04-10 14:50:48.6620000',NULL,NULL),
    (341,N'View',3,338,N'View Books',0,1,1,'2025-04-10 14:51:01.0260000',NULL,NULL),
    (342,N'Delete',3,338,N'Delete Books',0,1,1,'2025-04-10 14:51:13.4660000',NULL,NULL),
    (343,N'Categories',2,338,N'Categories Of Books',1,1,1,'2025-04-10 14:52:06.2750000',1,'2025-04-11 18:48:18.6560000'),
    (344,N'Author',2,338,N'Author Of Books',1,1,1,'2025-04-10 14:52:42.3210000',1,'2025-04-11 18:46:47.8140000'),
    (345,N'Publication',2,338,N'Publication Of Books',1,1,1,'2025-04-10 14:53:06.3520000',1,'2025-04-11 18:47:37.0900000'),
    (346,N'Book Issue',2,337,N'Book Issue Module',0,1,1,'2025-04-10 14:53:58.2180000',NULL,NULL),
    (347,N'Add',3,346,N'Add Book Issue',0,1,1,'2025-04-10 14:54:24.6540000',NULL,NULL),
    (348,N'Edit',3,346,N'Edit Book Issue',0,1,1,'2025-04-10 14:54:42.4380000',NULL,NULL),
    (349,N'View',3,346,N'View Book Issue',0,1,1,'2025-04-10 14:54:54.9980000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (350,N'Return Book',3,346,N'Return Book Library',0,1,1,'2025-04-10 14:55:25.0150000',NULL,NULL),
    (351,N'Book Authors',2,337,N'Book Authors Module',0,1,1,'2025-04-10 14:55:57.3160000',NULL,NULL),
    (352,N'Add',3,351,N'Add Book Authors',0,1,1,'2025-04-10 14:56:15.8980000',NULL,NULL),
    (353,N'Edit',3,351,N'Edit Book Authors',0,1,1,'2025-04-10 14:56:32.6520000',NULL,NULL),
    (354,N'View',3,351,N'View Book Authors',0,1,1,'2025-04-10 14:56:47.4430000',NULL,NULL),
    (355,N'Delete',3,351,N'Delete Book Authors',0,1,1,'2025-04-10 14:57:00.1830000',NULL,NULL),
    (356,N' Book Publications',2,337,N'Book Publications Module',0,1,1,'2025-04-10 14:57:30.9860000',1,'2025-04-10 14:57:39.7250000'),
    (357,N'Add',3,356,N'Add Book Publications',0,1,1,'2025-04-10 14:58:07.9480000',NULL,NULL),
    (358,N'Edit',3,356,N'Edit Book Publications',0,1,1,'2025-04-10 14:58:21.4390000',NULL,NULL),
    (359,N'View',3,356,N'View Book Publications',0,1,1,'2025-04-10 14:58:42.6820000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (360,N'Delete',3,356,N'Delete Book Publications',0,1,1,'2025-04-10 14:58:57.4310000',NULL,NULL),
    (361,N'Book Category',2,337,N'Book Category Module',0,1,1,'2025-04-10 15:01:26.7620000',NULL,NULL),
    (362,N'Add',3,361,N'Add Book Category',0,1,1,'2025-04-10 15:01:45.0490000',NULL,NULL),
    (363,N'Edit',3,361,N'Edit Book Category',0,1,1,'2025-04-10 15:02:02.9580000',NULL,NULL),
    (364,N'View',3,361,N'View Book Category',0,1,1,'2025-04-10 15:02:38.7990000',NULL,NULL),
    (365,N'Delete',3,361,N'Delete Book Category',0,1,1,'2025-04-10 15:03:05.3560000',NULL,NULL),
    (366,N'Payroll',1,NULL,N'Payroll Group',0,1,1,'2025-04-10 15:03:42.6030000',NULL,NULL),
    (367,N'Addition Deduction',2,366,N'Addition Deduction Module',0,1,1,'2025-04-10 15:16:28.3360000',NULL,NULL),
    (368,N'Add',3,367,N'Add Addition Deduction',0,1,1,'2025-04-10 15:16:41.7770000',NULL,NULL),
    (369,N'Edit',3,367,N'Edit Addition Deduction',0,1,1,'2025-04-10 15:16:59.6050000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (370,N'View',3,367,N'View Addition Deduction',0,1,1,'2025-04-10 15:18:15.0090000',1,'2025-04-10 15:18:57.3400000'),
    (371,N'Delete',3,367,N'Delete Addition Deduction',0,1,1,'2025-04-10 15:18:31.1740000',1,'2025-04-10 15:19:18.2930000'),
    (372,N'Redirect To Addition Deduction',3,367,N'Redirect To Addition Deduction',0,1,1,'2025-04-10 15:20:00.1390000',NULL,NULL),
    (373,N'Generate Payslip',2,366,N'Generate Payslip Module',0,1,1,'2025-04-10 15:20:40.7740000',NULL,NULL),
    (374,N'View',3,373,N'View Generate Payslip',0,1,1,'2025-04-10 15:22:05.4780000',NULL,NULL),
    (375,N'Generate Payslip',3,373,N'Generate Payslip',0,1,1,'2025-04-10 15:22:19.1940000',NULL,NULL),
    (376,N'Payslips',2,366,N'Payslips Module',0,1,1,'2025-04-10 15:23:01.9970000',NULL,NULL),
    (377,N'View ',3,376,N'View Payslips',0,1,1,'2025-04-10 15:23:42.6610000',1,'2025-04-11 16:33:16.9540000'),
    (378,N'Download Payslips',3,376,N'Download Payslips Of Payslips',0,1,1,'2025-04-10 15:24:39.0800000',NULL,NULL),
    (379,N'Inventory Management',1,NULL,N'Inventory Management',0,1,1,'2025-04-10 15:27:40.8920000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (380,N'Store Categories',2,379,N'Store Categories Module',0,1,1,'2025-04-10 15:28:07.2630000',NULL,NULL),
    (381,N'Add',3,380,N'Add Store Categories',0,1,1,'2025-04-10 15:29:29.8940000',NULL,NULL),
    (382,N'Edit',3,380,N'Edit Store Categories',0,1,1,'2025-04-10 15:29:43.3890000',NULL,NULL),
    (383,N'Delete',3,380,N'Delete Store Categories',0,1,1,'2025-04-10 15:30:00.5390000',NULL,NULL),
    (384,N'View',3,380,N'View Store Categories',0,1,1,'2025-04-10 15:30:21.8470000',NULL,NULL),
    (385,N'Store Types',2,379,N'Store Types Module',0,1,1,'2025-04-10 15:31:04.7050000',NULL,NULL),
    (386,N'Add',3,385,N'Add Store Types',0,1,1,'2025-04-10 15:33:28.6890000',NULL,NULL),
    (387,N'Edit',3,385,N'Edit Store Types',0,1,1,'2025-04-10 15:33:54.9760000',NULL,NULL),
    (388,N'View',3,385,N'View Store Types',0,1,1,'2025-04-10 15:34:09.5430000',NULL,NULL),
    (389,N'Delete',3,385,N'Delete Store Types',0,1,1,'2025-04-10 15:34:25.8400000',NULL,NULL);
    
INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (390,N'Stores',2,379,N'Stores Module',0,1,1,'2025-04-10 15:35:04.3950000',NULL,NULL),
    (391,N'Add',3,390,N'Add Stores',0,1,1,'2025-04-10 15:36:53.2280000',NULL,NULL),
    (392,N'Edit',3,390,N'Edit Stores',0,1,1,'2025-04-10 15:37:08.7530000',NULL,NULL),
    (393,N'View',3,390,N'View Stores',0,1,1,'2025-04-10 15:37:23.8690000',NULL,NULL),
    (394,N'Delete',3,390,N'Delete Stores',0,1,1,'2025-04-10 15:37:37.7410000',NULL,NULL),
    (395,N'Item Categories',2,379,N'Item Categories Module',0,1,1,'2025-04-10 15:38:14.0560000',NULL,NULL),
    (396,N'Add',3,395,N'Add Item Categories',0,1,1,'2025-04-10 15:40:48.1650000',NULL,NULL),
    (397,N'Edit',3,395,N'Edit Item Categories',0,1,1,'2025-04-10 15:41:23.2260000',NULL,NULL),
    (398,N'View',3,395,N'View Item Categories',0,1,1,'2025-04-10 15:41:39.9570000',NULL,NULL),
    (399,N'Delete',3,395,N'Delete Item Categories',0,1,1,'2025-04-10 15:42:06.1770000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (400,N' Store Items',2,379,N'Store Items Module',0,1,1,'2025-04-10 15:42:51.2250000',NULL,NULL),
    (401,N'Add',3,400,N'Add Store Items',0,1,1,'2025-04-10 15:43:07.9610000',NULL,NULL),
    (402,N'Edit',3,400,N'Edit Store Items',0,1,1,'2025-04-10 15:43:26.4250000',NULL,NULL),
    (403,N'View',3,400,N'View Store Items',0,1,1,'2025-04-10 15:43:40.4120000',NULL,NULL),
    (404,N'Delete',3,400,N'Delete Store Items',0,1,1,'2025-04-10 15:44:01.8370000',NULL,NULL),
    (405,N' Supplier Type',2,379,N'Supplier Type Module',0,1,1,'2025-04-10 15:45:26.7110000',NULL,NULL),
    (406,N'Add',3,405,N'Add Supplier Type',0,1,1,'2025-04-10 15:45:41.9850000',NULL,NULL),
    (407,N'Edit',3,405,N'Edit Supplier Type',0,1,1,'2025-04-10 15:45:54.0820000',NULL,NULL),
    (408,N'View',3,405,N'View Supplier Type',0,1,1,'2025-04-10 15:46:32.7310000',NULL,NULL),
    (409,N'Delete',3,405,N'Delete Supplier Type',0,1,1,'2025-04-10 15:46:47.0740000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (410,N'Suppliers',2,379,N'Suppliers Module',0,1,1,'2025-04-10 15:47:46.1840000',NULL,NULL),
    (411,N'Add',3,410,N'Add Suppliers',0,1,1,'2025-04-10 15:48:04.6960000',NULL,NULL),
    (412,N'Edit',3,410,N'Edit Suppliers',0,1,1,'2025-04-10 15:48:17.2870000',NULL,NULL),
    (413,N'Delete',3,410,N'Delete Suppliers',0,1,1,'2025-04-10 15:48:33.2010000',NULL,NULL),
    (414,N'View',3,410,N'View Suppliers',0,1,1,'2025-04-10 15:48:46.1530000',NULL,NULL),
    (415,N'Item Requests',2,379,N'Item Requests Module',0,1,1,'2025-04-10 15:49:23.1130000',NULL,NULL),
    (416,N'Add',3,415,N'Add Item Requests',0,1,1,'2025-04-10 15:49:43.5010000',NULL,NULL),
    (417,N'Edit',3,415,N'Edit Item Requests',0,1,1,'2025-04-10 15:49:56.8340000',NULL,NULL),
    (418,N'View',3,415,N'View Item Requests',0,1,1,'2025-04-10 15:50:23.9830000',NULL,NULL),
    (419,N'Delete',3,415,N'Delete Item Requests',0,1,1,'2025-04-10 15:50:48.1800000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (420,N'View Item Requests',3,415,N'View Item Requests For Item Requests',0,1,1,'2025-04-10 15:53:42.8260000',NULL,NULL),
    (421,N'Issue Item Requests',3,415,N'Issue Item Requests For Item Requests',0,1,1,'2025-04-10 15:55:12.9850000',NULL,NULL),
    (422,N'Reject Item Requests',3,415,N'Reject Item Requests Of Item Requests',0,1,1,'2025-04-10 16:02:00.4710000',NULL,NULL),
    (423,N'Purchase Orders',2,379,N'Purchase Orders Module',0,1,1,'2025-04-10 16:02:28.7010000',NULL,NULL),
    (424,N'Add',3,423,N'Add Purchase Orders',0,1,1,'2025-04-10 16:02:40.8340000',NULL,NULL),
    (425,N'Edit',3,423,N'Edit Purchase Orders',0,1,1,'2025-04-10 16:03:13.9290000',NULL,NULL),
    (426,N'Delete',3,423,N'Delete Purchase Orders',0,1,1,'2025-04-10 16:03:30.3130000',NULL,NULL),
    (427,N'View',3,423,N'View Purchase Orders',0,1,1,'2025-04-10 16:05:07.6960000',NULL,NULL),
    (428,N'View Purchase Orders',3,423,N'View Purchase Orders Of Purchase Orders',0,1,1,'2025-04-10 16:05:48.2540000',NULL,NULL),
    (429,N'Issue Purchase Orders',3,423,N'Issue Purchase Orders Of Purchase Orders',0,1,1,'2025-04-10 16:07:02.2790000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (430,N'Reject Purchase Orders',3,423,N'Reject Purchase Orders Of Purchase Orders',0,1,1,'2025-04-10 16:07:42.0640000',NULL,NULL),
    (431,N'GRN',2,379,N'GRN Module',0,1,1,'2025-04-10 16:09:18.0750000',NULL,NULL),
    (432,N'Add',3,431,N'Add GRN',0,1,1,'2025-04-10 16:09:33.4180000',NULL,NULL),
    (433,N'View',3,431,N'View GRN',0,1,1,'2025-04-10 16:09:51.0240000',1,'2025-04-10 16:14:31.3980000'),
    (434,N'View GRN',3,431,N'View GRN',0,1,1,'2025-04-10 16:10:09.0900000',1,'2025-04-10 16:14:57.5530000'),
    (435,N'Billing and invoices',2,379,N'Billing and invoices Module',0,1,1,'2025-04-10 16:10:26.2520000',1,'2025-04-10 16:16:18.1860000'),
    (436,N'View',3,435,N'View Billing and invoices',0,1,1,'2025-04-10 16:10:58.0680000',1,'2025-04-10 16:17:44.9670000'),
    (437,N'Add',3,435,N'Add Billing and invoices',0,1,1,'2025-04-10 16:11:21.8920000',1,'2025-04-10 16:19:43.4670000'),
    (438,N'View Billing and invoices',3,435,N'View Billing and invoices',0,1,1,'2025-04-10 16:11:47.8530000',1,'2025-04-10 16:20:13.0320000'),
    (439,N'Reports',2,379,N'Reports Module',0,1,1,'2025-04-10 16:20:52.4110000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (440,N'Generate',3,439,N'Generate Reports',0,1,1,'2025-04-10 16:21:23.4580000',NULL,NULL),
    (441,N'Utility',1,NULL,N'Utility',0,1,1,'2025-04-10 16:30:54.9180000',1,'2025-04-10 16:31:24.2050000'),
    (442,N'Id Cards',1,441,N'Id Cards Of Utility',0,1,1,'2025-04-10 16:32:05.7990000',NULL,NULL),
    (443,N'Generate Id Card',2,442,N'Generate Id Card Module',0,1,1,'2025-04-10 16:34:15.3860000',NULL,NULL),
    (444,N'Generate Id Cards',3,443,N'Generate Id Cards',0,1,1,'2025-04-10 16:37:50.2350000',NULL,NULL),
    (445,N'Id card',2,442,N'Id card',0,1,1,'2025-04-10 16:38:15.0300000',NULL,NULL),
    (446,N'View',3,445,N'View Id card',0,1,1,'2025-04-10 16:38:46.1930000',NULL,NULL),
    (447,N'Download Id card',3,445,N'Download Id card',0,1,1,'2025-04-10 16:39:23.9100000',NULL,NULL),
    (448,N'Student Profile Image Update',2,441,N'Student Profile Image Update Module',0,1,1,'2025-04-10 16:40:11.8430000',NULL,NULL),
    (449,N'Upload Image',3,448,N'Upload Image Of Student Profile Image Update',0,1,1,'2025-04-10 16:40:57.9860000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (450,N'Notes',2,441,N'Notes Module',0,1,1,'2025-04-10 16:41:43.3330000',NULL,NULL),
    (451,N'Add',3,450,N'Add Notes',0,1,1,'2025-04-10 16:42:00.1730000',NULL,NULL),
    (452,N'Edit',3,450,N'Edit Notes',0,1,1,'2025-04-10 16:42:21.8690000',NULL,NULL),
    (453,N'View',3,450,N'View Notes',0,1,1,'2025-04-10 16:42:45.8320000',NULL,NULL),
    (454,N'Delete',3,450,N'Delete Notes',0,1,1,'2025-04-10 16:43:04.9160000',NULL,NULL),
    (455,N'Shared With Me',3,450,N'Shared With Me Notes',0,1,1,'2025-04-10 16:43:36.0000000',NULL,NULL),
    (456,N'Meetings',2,441,N'Meetings Module',0,1,1,'2025-04-10 16:44:08.4360000',NULL,NULL),
    (457,N'Add',3,456,N'Add Meetings',0,1,1,'2025-04-10 16:44:31.6830000',NULL,NULL),
    (458,N'Edit',3,456,N'Edit Meetings',0,1,1,'2025-04-10 16:44:46.9400000',NULL,NULL),
    (459,N'View',3,456,N'View Meetings',0,1,1,'2025-04-10 16:45:07.2450000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (460,N'Delete',3,456,N'Delete Meetings',0,1,1,'2025-04-10 16:45:28.6070000',NULL,NULL),
    (461,N'Hostels',2,441,N'Hostels Module',0,1,1,'2025-04-10 16:46:06.2600000',NULL,NULL),
    (462,N'Add',3,461,N'Add Hostels',0,1,1,'2025-04-10 16:46:30.9080000',NULL,NULL),
    (463,N'Edit',3,461,N'Edit Hostels',0,1,1,'2025-04-10 16:46:54.0260000',NULL,NULL),
    (464,N'View',3,461,N'View Hostels',0,1,1,'2025-04-10 16:47:15.0450000',NULL,NULL),
    (465,N'Delete',3,461,N'Delete Hostels',0,1,1,'2025-04-10 16:47:41.6100000',NULL,NULL),
    (466,N'Redirect To Hostels Rooms',2,461,N'Redirect To Hostels Rooms Of Hostels',0,1,1,'2025-04-10 16:49:14.4120000',1,'2025-04-14 16:35:20.5230000'),
    (467,N'Circular',2,441,N'Circular Module',0,1,1,'2025-04-10 17:05:42.6510000',NULL,NULL),
    (468,N'Add',3,467,N'Add Circular',0,1,1,'2025-04-10 17:06:02.4170000',NULL,NULL),
    (469,N'Edit',3,467,N'Edit Circular',0,1,1,'2025-04-10 17:06:18.8490000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (470,N'View',3,467,N'View Circular',0,1,1,'2025-04-10 17:06:35.2180000',NULL,NULL),
    (471,N'Delete',3,467,N'Delete Circular',0,1,1,'2025-04-10 17:06:49.6220000',NULL,NULL),
    (472,N'Approve Circular',3,467,N'Approve Circular',0,1,1,'2025-04-10 17:07:16.1750000',NULL,NULL),
    (473,N'Reject Circular',3,467,N'Reject Circular',0,1,1,'2025-04-10 17:07:37.6700000',NULL,NULL),
    (474,N'Read Users',3,467,N'Read Users Of Circular',0,1,1,'2025-04-10 17:08:18.5020000',NULL,NULL),
    (475,N'Description',3,467,N'Description Circular',0,1,1,'2025-04-10 17:09:16.3330000',NULL,NULL),
    (476,N'Circular Setting',2,467,N'Circular Setting',0,1,1,'2025-04-10 17:09:52.3620000',1,'2025-04-11 19:07:23.3850000'),
    (477,N'Visitor Logs',2,441,N'Visitor Logs MOdule',0,1,1,'2025-04-10 17:10:24.1010000',NULL,NULL),
    (478,N'Add',3,477,N'Add Visitor Logs',0,1,1,'2025-04-10 17:11:16.5450000',NULL,NULL),
    (479,N'Edit',3,477,N'Edit Visitor Logs',0,1,1,'2025-04-10 17:11:38.7130000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (480,N'View',3,477,N'View Visitor Logs',0,1,1,'2025-04-10 17:11:57.7540000',NULL,NULL),
    (481,N'Delete',3,477,N'Delete Visitor Logs',0,1,1,'2025-04-10 17:12:14.9330000',NULL,NULL),
    (482,N' Gate Pass',2,441,N'Gate Pass Module',0,1,1,'2025-04-10 17:16:11.1390000',NULL,NULL),
    (483,N'Add',3,482,N'Add Gate Pass',0,1,1,'2025-04-10 17:16:34.9030000',NULL,NULL),
    (484,N'Edit',3,482,N'Edit Gate Pass',0,1,1,'2025-04-10 17:16:53.4140000',NULL,NULL),
    (485,N'Delete',3,482,N'Delete Gate Pass',0,1,1,'2025-04-10 17:17:11.3840000',NULL,NULL),
    (486,N'View',3,482,N'View Gate Pass',0,1,1,'2025-04-10 17:17:26.5360000',NULL,NULL),
    (487,N'Audit Logs',2,441,N'Audit Logs Module',0,1,1,'2025-04-10 17:17:56.6070000',NULL,NULL),
    (488,N'View',3,487,N'View Audit Logs',0,1,1,'2025-04-10 17:18:09.6110000',NULL,NULL),
    (489,N'Opinion Polls',2,441,N'Opinion Polls Group Of Utility',0,1,1,'2025-04-10 17:19:44.6400000',1,'2025-04-11 12:23:50.9840000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (490,N'Manage Opinion Polls',2,489,N'Manage Opinion Polls Module',0,1,1,'2025-04-10 17:20:12.5260000',NULL,NULL),
    (491,N'Add',3,490,N'Add Manage Opinion Polls',0,1,1,'2025-04-10 17:20:31.8890000',NULL,NULL),
    (492,N'Edit',3,490,N'Edit Manage Opinion Polls',0,1,1,'2025-04-10 17:20:48.1050000',NULL,NULL),
    (493,N'View',3,490,N'View Manage Opinion Polls',0,1,1,'2025-04-10 17:21:07.2710000',NULL,NULL),
    (494,N'Delete',3,490,N'Delete Manage Opinion Polls',0,1,1,'2025-04-10 17:21:32.0420000',NULL,NULL),
    (495,N'Upload Image Report',3,314,N'Upload Image Report For Activity Function',0,1,1,'2025-04-10 17:25:51.2290000',NULL,NULL),
    (496,N'View Document',3,314,N'View Document Of Activity Function',0,1,1,'2025-04-10 17:29:56.9180000',NULL,NULL),
    (497,N'Answer Opinion Polls',2,489,N'Answer Opinion Polls Module',0,1,1,'2025-04-10 17:33:40.4740000',NULL,NULL),
    (498,N'Answer Poll',3,497,N'Answer Poll',0,1,1,'2025-04-10 17:39:18.1820000',NULL,NULL),
    (499,N'Health',2,441,N'Health',0,1,1,'2025-04-10 17:42:16.4380000',1,'2025-04-11 12:24:38.3140000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (500,N' Monthly Health Report',2,499,N'Monthly Health Report Module',0,1,1,'2025-04-10 17:43:25.8670000',NULL,NULL),
    (501,N'Add',3,500,N'Add Monthly Health Report',0,1,1,'2025-04-10 17:44:11.2630000',NULL,NULL),
    (502,N'View',3,500,N'View Monthly Health Report',0,1,1,'2025-04-10 17:44:27.9370000',NULL,NULL),
    (503,N'Delete',3,500,N'Delete Monthly Health Report',0,1,1,'2025-04-10 17:44:50.4580000',NULL,NULL),
    (504,N' Medical Administration',2,499,N'Medical Administration Module',0,1,1,'2025-04-10 17:46:52.8650000',NULL,NULL),
    (505,N'View',3,504,N'View Medical Administration',0,1,1,'2025-04-10 17:54:03.1480000',NULL,NULL),
    (506,N'Message',3,504,N'Message Medical Administration',0,1,1,'2025-04-10 17:54:23.9750000',NULL,NULL),
    (507,N'Delete',3,504,N'Delete Medical Administration',0,1,1,'2025-04-10 17:54:49.0510000',NULL,NULL),
    (508,N' Health And Medical',2,499,N'Health And Medical Module',0,1,1,'2025-04-10 17:55:55.9370000',NULL,NULL),
    (509,N'Add',3,508,N'Add Health And Medical',0,1,1,'2025-04-10 17:56:19.0610000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (510,N'Edit',3,508,N'Edit Health And Medical',0,1,1,'2025-04-10 17:56:37.9940000',NULL,NULL),
    (511,N'View',3,508,N'View Health And Medical',0,1,1,'2025-04-10 17:56:57.7300000',NULL,NULL),
    (512,N'Delete',3,508,N'Delete Health And Medical',0,1,1,'2025-04-10 17:57:15.4660000',NULL,NULL),
    (513,N'View Thumbnail',3,508,N'View Thumbnail Health And Medical',0,1,1,'2025-04-10 17:58:32.5460000',NULL,NULL),
    (514,N'Idea Box',2,441,N'Idea Box Module',0,1,1,'2025-04-10 18:00:14.6120000',NULL,NULL),
    (515,N'View',3,514,N'View Idea Box',0,1,1,'2025-04-10 18:06:27.9240000',NULL,NULL),
    (516,N'View Comment And Like',3,514,N'View Comment And Like Idea Box',0,1,1,'2025-04-10 18:06:59.1120000',1,'2025-04-10 18:07:34.8860000'),
    (517,N'Edit Status',3,514,N'Edit Status Idea Box',0,1,1,'2025-04-10 18:08:04.3280000',NULL,NULL),
    (518,N'Idea Category',2,514,N'Idea Category Idea Box',0,1,1,'2025-04-10 18:09:46.2210000',1,'2025-04-11 19:11:57.5920000'),
    (519,N'Add ',3,514,N'Add Idea Category In Idea Box',0,1,1,'2025-04-10 18:12:57.3300000',1,'2025-04-11 16:39:10.6810000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (520,N'Edit',3,514,N'Edit Idea Category In Idea Box',0,1,1,'2025-04-10 18:13:21.5090000',1,'2025-04-11 16:39:16.1780000'),
    (521,N'View',3,514,N'View Idea Category In Idea Box',0,1,1,'2025-04-10 18:14:32.3670000',1,'2025-04-11 16:39:22.1240000'),
    (522,N'Delete',3,514,N'Delete Idea Category In Idea Box',0,1,1,'2025-04-10 18:14:57.1420000',1,'2025-04-11 16:39:30.5060000'),
    (523,N'Add',3,278,N'Add Topic',0,1,1,'2025-04-10 19:07:55.1940000',1,'2025-04-11 10:27:32.9220000'),
    (524,N'Edit',3,278,N'Edit Topic',0,1,1,'2025-04-10 19:08:33.6310000',NULL,NULL),
    (525,N'View',3,278,N'View Topic',0,1,1,'2025-04-10 19:08:57.2020000',NULL,NULL),
    (526,N'Delete',3,278,N'Delete Topic',0,1,1,'2025-04-10 19:09:20.3200000',NULL,NULL),
    (527,N'Edit Time Table (Faculty View)',3,95,N'Edit Time Table (Faculty View)',0,1,1,'2025-04-11 11:00:47.7570000',NULL,NULL),
    (528,N'Reports',1,NULL,N'Reports Group',0,1,1,'2025-04-11 11:04:11.2820000',NULL,NULL),
    (529,N'Attendance Weekly Report',2,528,N'Attendance Weekly Report Module',0,1,1,'2025-04-11 11:06:12.8510000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (530,N'View',3,529,N'View Attendance Weekly Report',0,1,1,'2025-04-11 11:06:38.6670000',NULL,NULL),
    (531,N'Assignments Weekly Report',2,528,N'Assignments Weekly Report Module',0,1,1,'2025-04-11 11:07:06.1670000',NULL,NULL),
    (532,N'Check Paper',3,129,N'Check Paper For Exam',0,1,1,'2025-04-11 11:11:36.6010000',NULL,NULL),
    (533,N'View',3,531,N'View Assignment Weekly Report',0,1,1,'2025-04-11 11:15:15.9630000',NULL,NULL),
    (534,N'Assignments Report',2,528,N'Assignments Report Module',0,1,1,'2025-04-11 11:15:40.9410000',NULL,NULL),
    (535,N'View',3,534,N'View Assignments Report',0,1,1,'2025-04-11 11:15:56.3160000',NULL,NULL),
    (536,N' Exam Report',2,528,N'Exam Report Module',0,1,1,'2025-04-11 11:16:30.7390000',NULL,NULL),
    (537,N'View',3,536,N'View Exam Report ',0,1,1,'2025-04-11 11:16:47.0480000',NULL,NULL),
    (538,N'Student Individual Report',2,528,N'Student Individual Report Module',0,1,1,'2025-04-11 11:18:29.7940000',NULL,NULL),
    (539,N'View',3,538,N'View Student Individual Report',0,1,1,'2025-04-11 11:18:46.3730000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (540,N'Fees Report',2,528,N'Fees Report Module',0,1,1,'2025-04-11 11:19:22.4250000',NULL,NULL),
    (541,N'View',3,540,N'View Fees Report',0,1,1,'2025-04-11 11:19:35.3390000',NULL,NULL),
    (542,N'Monthly Study Report',2,528,N'Monthly Study Report Module',0,1,1,'2025-04-11 11:20:06.7320000',NULL,NULL),
    (543,N'View',3,542,N'View Monthly Study Report',0,1,1,'2025-04-11 11:21:01.3710000',NULL,NULL),
    (544,N'Add',3,542,N'Add Monthly Study Report',0,1,1,'2025-04-11 11:23:55.5010000',NULL,NULL),
    (545,N'Delete',3,542,N'Delete Monthly Study Report',0,1,1,'2025-04-11 11:24:21.3250000',NULL,NULL),
    (546,N'Report History',2,528,N'Report History Module',0,1,1,'2025-04-11 11:25:20.1850000',NULL,NULL),
    (547,N'View',3,546,N'View Report History',0,1,1,'2025-04-11 11:31:13.7590000',NULL,NULL),
    (548,N'Chat',1,NULL,N'Chat',0,1,1,'2025-04-11 11:41:02.8050000',NULL,NULL),
    (549,N'New Chat',2,548,N'Add New Chat',0,1,1,'2025-04-11 11:45:23.3440000',1,'2025-04-14 10:29:47.1440000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (550,N'Group Chat',2,548,N'Add Group Chat',0,1,1,'2025-04-11 11:46:40.2010000',1,'2025-04-14 10:30:34.0220000'),
    (551,N'Send Message',3,548,N'Send Message',0,1,1,'2025-04-11 11:47:20.2470000',NULL,NULL),
    (552,N'View',3,548,N'View Chat',0,1,1,'2025-04-11 11:47:37.3050000',NULL,NULL),
    (553,N'Language Setting',1,NULL,N'Language Setting',1,1,1,'2025-04-11 12:04:56.2020000',1,'2025-04-14 10:04:26.2700000'),
    (554,N'Language',2,553,N'Language Module',1,1,1,'2025-04-11 12:05:30.1120000',1,'2025-04-14 10:04:22.5940000'),
    (555,N'Add',3,554,N'Add Language',1,1,1,'2025-04-11 12:05:49.6020000',1,'2025-04-14 10:04:18.9140000'),
    (556,N'Edit',3,554,N'Edit Language',1,1,1,'2025-04-11 12:06:02.4750000',1,'2025-04-14 10:04:13.9790000'),
    (557,N'Delete',3,554,N'Delete Language',1,1,1,'2025-04-11 12:06:18.2010000',1,'2025-04-14 10:04:08.8240000'),
    (558,N'View',3,554,N'View Language',1,1,1,'2025-04-11 12:06:40.3890000',1,'2025-04-14 10:04:03.3420000'),
    (559,N'Label',2,553,N'Label Module',1,1,1,'2025-04-11 12:07:52.3290000',1,'2025-04-14 10:03:55.4540000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (560,N'Add',3,559,N'Add Label',1,1,1,'2025-04-11 12:08:23.5260000',1,'2025-04-14 10:05:34.3990000'),
    (561,N'Edit',3,559,N'Edit Label',1,1,1,'2025-04-11 12:08:37.4010000',1,'2025-04-14 10:05:30.9600000'),
    (562,N'Delete',3,559,N'Delete Label',1,1,1,'2025-04-11 12:08:50.2350000',1,'2025-04-14 10:05:27.4880000'),
    (563,N'View',3,559,N'View Label',1,1,1,'2025-04-11 12:09:07.8340000',1,'2025-04-14 10:05:23.8540000'),
    (564,N'Translation',2,553,N'Translation Module',1,1,1,'2025-04-11 12:29:06.2620000',1,'2025-04-14 10:03:50.5150000'),
    (565,N'Add',3,564,N'Add Translation',1,1,1,'2025-04-11 12:39:12.8000000',1,'2025-04-14 10:05:51.7600000'),
    (566,N'Edit',3,564,N'Edit Translation',1,1,1,'2025-04-11 12:39:32.5990000',1,'2025-04-14 10:05:55.1880000'),
    (567,N'View',3,564,N'View Translation',1,1,1,'2025-04-11 12:39:50.2280000',1,'2025-04-14 10:06:00.7980000'),
    (568,N'Delete',3,564,N'Delete Translation',1,1,1,'2025-04-11 12:40:02.3010000',1,'2025-04-14 10:06:05.9450000'),
    (569,N'Manage',3,586,N'Manage Attendance Status',0,1,1,'2025-04-11 12:52:21.1580000',1,'2025-04-11 17:28:24.3200000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (570,N'View',3,586,N'View Attendance Status',0,1,1,'2025-04-11 12:53:23.3190000',1,'2025-04-11 17:28:15.6590000'),
    (571,N'View Category',3,587,N'View Category Calendar',0,1,1,'2025-04-11 13:05:56.9720000',1,'2025-04-11 13:59:37.5260000'),
    (572,N'Manage Admission From Config',3,585,N'Manage Admission From Config From Admission Inquiry',0,1,1,'2025-04-11 13:14:43.8260000',1,'2025-04-11 13:54:54.8630000'),
    (573,N'View Admission From Config',3,585,N'View Admission From Config From Admission Inquiry',0,1,1,'2025-04-11 13:15:33.6480000',1,'2025-04-11 13:54:43.8700000'),
    (574,N'Manage Academic Branch',3,584,N'Manage Academic Branch From Location',0,1,1,'2025-04-11 13:19:01.5280000',1,'2025-04-11 13:53:35.8740000'),
    (575,N'View Academic Branch',3,584,N'View Academic Branch From Location',0,1,1,'2025-04-11 13:19:31.2820000',1,'2025-04-11 13:53:21.4970000'),
    (576,N'Manage Chapters',3,583,N'Manage Chapters For Syllabus',0,1,1,'2025-04-11 13:23:07.2120000',1,'2025-04-11 13:52:03.4670000'),
    (577,N'View Chapters',3,583,N'View Chapters For Syllabus',0,1,1,'2025-04-11 13:23:38.3250000',1,'2025-04-11 13:51:52.9500000'),
    (578,N'Manage Assignment Type',3,580,N'Manage Assignment Type From Assignment',0,1,1,'2025-04-11 13:33:27.2940000',1,'2025-04-11 13:44:23.9580000'),
    (579,N'View Assignment Type',3,580,N'View Assignment Type In Assignment',0,1,1,'2025-04-11 13:34:31.5650000',1,'2025-04-11 13:43:46.0310000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (580,N'Assignment Type',2,112,N'Assignment Type Module For Assignment',0,1,1,'2025-04-11 13:38:16.8280000',NULL,NULL),
    (581,N'View Submission',3,112,N'View Submission For Assignment',0,1,1,'2025-04-11 13:47:17.9890000',NULL,NULL),
    (582,N'View Attachment',3,112,N'View Attachment For Assignment',0,1,1,'2025-04-11 13:47:56.9690000',NULL,NULL),
    (583,N'Chapters',2,102,N'Chapters Module',0,1,1,'2025-04-11 13:51:24.2130000',NULL,NULL),
    (584,N'Academic Branch',2,42,N'Academic Branch Module',0,1,1,'2025-04-11 13:52:52.1970000',NULL,NULL),
    (585,N'Admission From Config',2,26,N'Admission From Config Module',0,1,1,'2025-04-11 13:54:30.0760000',NULL,NULL),
    (586,N'Attendance Status',2,229,N'Attendance Status Module',0,1,1,'2025-04-11 13:56:27.9320000',NULL,NULL),
    (587,N'Category',2,20,N'Category Module',0,1,1,'2025-04-11 13:58:49.3930000',NULL,NULL),
    (588,N'Exam Type',2,124,N'Exam Type Module',0,1,1,'2025-04-11 14:03:09.5810000',NULL,NULL),
    (589,N'Manage Exam Type',3,588,N'Manage Exam Type',0,1,1,'2025-04-11 14:03:30.8440000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (590,N'View Exam Type',3,588,N'View Exam Type',0,1,1,'2025-04-11 14:03:51.9840000',NULL,NULL),
    (591,N'On Screen',2,124,N'On Screen Module',0,1,1,'2025-04-11 14:46:47.2360000',NULL,NULL),
    (592,N'Manage On Screen',3,591,N'Manage On Screen Of Exams ',0,1,1,'2025-04-11 14:47:30.1500000',NULL,NULL),
    (593,N'View On Screen',3,591,N'View On Screen Of Exams',0,1,1,'2025-04-11 14:48:15.2870000',NULL,NULL),
    (594,N'Album Category',2,185,N'Album Category Module',0,1,1,'2025-04-11 14:53:58.7180000',NULL,NULL),
    (595,N'Manage Album Category',3,594,N'Manage Album Category',0,1,1,'2025-04-11 14:54:13.1350000',1,'2025-04-11 14:54:35.6590000'),
    (596,N'View Album Category',3,594,N'View Album Category',0,1,1,'2025-04-11 14:54:59.2850000',NULL,NULL),
    (597,N'Template Category',2,190,N'Template Category Module',0,1,1,'2025-04-11 14:56:55.2980000',NULL,NULL),
    (598,N'Manage',3,597,N'Manage Template Category',0,1,1,'2025-04-11 14:57:35.6110000',NULL,NULL),
    (599,N'View',3,597,N'View Template Category',0,1,1,'2025-04-11 14:57:51.5410000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (600,N'Change Password',3,196,N'Change Password Principals',0,1,1,'2025-04-11 14:59:49.5650000',NULL,NULL),
    (601,N'Qualification',2,196,N'Qualification Module',0,1,1,'2025-04-11 15:00:22.6520000',NULL,NULL),
    (602,N'Manage',3,601,N'Manage Qualification',0,1,1,'2025-04-11 15:00:34.5300000',NULL,NULL),
    (603,N'View',3,601,N'View Qualification',0,1,1,'2025-04-11 15:00:46.5100000',NULL,NULL),
    (604,N'Change Password',3,201,N'Change Password Admin And Management',0,1,1,'2025-04-11 15:04:10.4650000',NULL,NULL),
    (605,N'Disable And Enable Admin',3,201,N'Disable And Enable Admin Of Admin And Management',0,1,1,'2025-04-11 15:04:40.5620000',1,'2025-04-11 18:26:11.4310000'),
    (606,N'Show Inactive and Active',2,201,N'Show Inactive And Deactive Admin And Management',0,1,1,'2025-04-11 15:05:08.3240000',1,'2025-04-11 17:53:54.0150000'),
    (607,N'Department Work',2,201,N'Department Work Module',0,1,1,'2025-04-11 15:05:36.2030000',NULL,NULL),
    (608,N'Manage',3,607,N'Manage Department Work',0,1,1,'2025-04-11 15:05:54.6410000',NULL,NULL),
    (609,N'View',3,607,N'View Department Work',0,1,1,'2025-04-11 15:06:07.2710000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (610,N'Qualification',2,201,N'Qualification Module',0,1,1,'2025-04-11 15:06:30.7630000',1,'2025-04-11 15:06:42.6860000'),
    (611,N'Manage',3,610,N'Manage Qualification',0,1,1,'2025-04-11 15:07:05.3410000',NULL,NULL),
    (612,N'View',3,610,N'View Qualification',0,1,1,'2025-04-11 15:07:23.9800000',NULL,NULL),
    (613,N'Send Credential',2,201,N'Send Credential Module',0,1,1,'2025-04-11 15:09:18.1940000',NULL,NULL),
    (614,N'Change Password',3,206,N'Change Password Faculties',0,1,1,'2025-04-11 15:22:34.1970000',1,'2025-04-11 16:01:39.0620000'),
    (615,N'Disable And Enable Faculties',3,206,N'Disable And Enable Faculties',0,1,1,'2025-04-11 15:23:57.4390000',1,'2025-04-11 18:25:59.7160000'),
    (616,N'Show Inactive and Active',3,206,N'Show Inactive And Deactive Faculties',0,1,1,'2025-04-11 15:24:25.0220000',1,'2025-04-11 17:54:07.2210000'),
    (617,N'Send Credential',3,206,N'Send Credential Faculties',0,1,1,'2025-04-11 15:25:34.0930000',NULL,NULL),
    (618,N'Calendar Event',2,20,N'Calendar Event Module',0,1,1,'2025-04-11 15:35:29.9040000',NULL,NULL),
    (619,N'View',3,618,N'View Calendar Event',0,1,1,'2025-04-11 15:35:49.4490000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (620,N'Manage',3,618,N'Manage Calendar Event',0,1,1,'2025-04-11 15:36:55.5760000',NULL,NULL),
    (621,N'Show Inactive and Active',3,196,N'Show Inactive And Deactive Principal',0,1,1,'2025-04-11 15:46:26.6000000',1,'2025-04-11 17:54:15.1040000'),
    (622,N'Show Active And Inactive',3,211,N'Show Active And Inactive Students',0,1,1,'2025-04-11 15:47:06.7150000',1,'2025-04-11 17:19:41.9300000'),
    (623,N'Show Alumni',3,211,N'Show Alumni Students',0,1,1,'2025-04-11 15:48:15.4700000',NULL,NULL),
    (624,N'Show Students',3,211,N'Show Students',0,1,1,'2025-04-11 15:49:17.6070000',1,'2025-04-11 15:49:57.9250000'),
    (625,N'Send Credential',3,211,N'Send Credential Students',0,1,1,'2025-04-11 15:50:31.3100000',NULL,NULL),
    (626,N'Mark As Alumni',3,211,N'Mark As Alumni Students',0,1,1,'2025-04-11 15:51:13.5100000',NULL,NULL),
    (627,N'Caste',2,211,N'Caste Module',0,1,1,'2025-04-11 15:54:00.0300000',1,'2025-04-11 16:29:19.8850000'),
    (628,N'Manage',3,627,N'Manage Cast',0,1,1,'2025-04-11 15:54:31.0800000',1,'2025-04-11 16:28:53.9910000'),
    (629,N'Religion',2,211,N'Religion Module',0,1,1,'2025-04-11 15:54:49.5030000',1,'2025-04-11 16:35:20.8890000');

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (630,N'View',3,627,N'View Cast',0,1,1,'2025-04-11 15:55:16.1720000',1,'2025-04-11 16:29:51.7220000'),
    (631,N'View',3,252,N'View  Fees',0,1,1,'2025-04-11 16:19:12.1780000',NULL,NULL),
    (632,N'Late Fees Config',2,252,N'Late Fees Config Module',0,1,1,'2025-04-11 16:20:37.5230000',NULL,NULL),
    (633,N'Manage',3,632,N'Manage Late Fees Config',0,1,1,'2025-04-11 16:21:01.3000000',NULL,NULL),
    (634,N'View',3,632,N'View Late Fees Config
',0,1,1,'2025-04-11 16:21:36.1150000',NULL,NULL),
    (635,N'Receipt Fees Config',2,252,N'Receipt Fees Config Module
',0,1,1,'2025-04-11 16:22:20.8040000',NULL,NULL),
    (636,N'Manage',3,635,N'Manage Receipt Fees Config',0,1,1,'2025-04-11 16:23:05.8080000',NULL,NULL),
    (637,N'View ',3,635,N'View Receipt Fees Config',0,1,1,'2025-04-11 16:23:30.8810000',NULL,NULL),
    (638,N'Manage',3,629,N'Manage Religion',0,1,1,'2025-04-11 16:36:01.1150000',NULL,NULL),
    (639,N'View',3,629,N'View Religion',0,1,1,'2025-04-11 16:36:21.0900000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (640,N'Superstar',2,211,N'Superstar Module Of Students Setting',0,1,1,'2025-04-11 16:40:25.2140000',NULL,NULL),
    (641,N'Manage',3,640,N'Manage Superstar',0,1,1,'2025-04-11 16:40:48.3880000',NULL,NULL),
    (642,N'View',3,640,N'View Superstar',0,1,1,'2025-04-11 16:41:07.7270000',NULL,NULL),
    (643,N'Mark As InActive',3,211,N'Mark As InActive For Students',0,1,1,'2025-04-11 16:55:24.4780000',NULL,NULL),
    (644,N'Change Password',3,211,N'Change Password For Student',0,1,1,'2025-04-11 17:01:17.6110000',NULL,NULL),
    (645,N'Fee Collection',2,211,N'Fee Collection Students',0,1,1,'2025-04-11 17:01:58.7810000',1,'2025-04-15 16:40:27.7360000'),
    (646,N'Download I-card',3,211,N'Download I-card card Student',0,1,1,'2025-04-11 17:02:23.5630000',1,'2025-04-11 17:02:43.1400000'),
    (647,N'Download Student Certification',3,211,N'Download Student Certification Students',0,1,1,'2025-04-11 17:03:46.3320000',NULL,NULL),
    (648,N'Add Attendance',3,211,N'Add Attendance Students',0,1,1,'2025-04-11 17:04:28.0560000',NULL,NULL),
    (649,N'View Profile',3,211,N'View Profile Students',0,1,1,'2025-04-11 17:05:02.9250000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (650,N'Health Details',3,211,N'Health Details Students',0,1,1,'2025-04-11 17:05:36.4380000',NULL,NULL),
    (651,N'Guardian',2,211,N'Guardian Module',0,1,1,'2025-04-11 17:06:30.1180000',NULL,NULL),
    (652,N'Manage',3,651,N'Manage Guardian',0,1,1,'2025-04-11 17:06:50.7300000',NULL,NULL),
    (653,N'View',3,651,N'View Guardian',0,1,1,'2025-04-11 17:07:03.3770000',NULL,NULL),
    (654,N'Sibling',2,211,N'Sibling Module',0,1,1,'2025-04-11 17:07:37.3980000',NULL,NULL),
    (655,N'Manage',3,654,N'Manage Sibling',0,1,1,'2025-04-11 17:07:50.3280000',NULL,NULL),
    (656,N'View',3,654,N'View Sibling',0,1,1,'2025-04-11 17:08:08.5440000',NULL,NULL),
    (657,N'Change Password',3,218,N'Change Password Driver',0,1,1,'2025-04-11 17:10:36.8970000',NULL,NULL),
    (658,N'Disable And Enable Driver',3,218,N'Disable And Enable Driver',0,1,1,'2025-04-11 17:11:21.9700000',1,'2025-04-11 18:25:48.2110000'),
    (659,N'Show Active And Inactive',3,218,N'Show Active And Inactive Driver',0,1,1,'2025-04-11 17:11:54.8860000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (660,N'Disable And Enable Agent',3,223,N'Disable And Enable Agent',0,1,1,'2025-04-11 17:13:04.7530000',1,'2025-04-11 18:25:27.0320000'),
    (661,N'Show Active And Inactive',3,223,N'Show Active And Inactive Agent',0,1,1,'2025-04-11 17:13:40.7290000',NULL,NULL),
    (662,N'Agent Category',2,223,N'Agent Category Module',0,1,1,'2025-04-11 17:14:07.7980000',NULL,NULL),
    (663,N'Manage',3,662,N'Manage Agent Category',0,1,1,'2025-04-11 17:14:21.0840000',NULL,NULL),
    (664,N'View',3,662,N'View Agent Category',0,1,1,'2025-04-11 17:14:34.7600000',NULL,NULL),
    (665,N'Setting',3,229,N'Setting Manual Attendance',0,1,1,'2025-04-11 17:29:49.1730000',NULL,NULL),
    (666,N'Leave Cancelled',3,234,N'Leave Cancelled For My Leaves',0,1,1,'2025-04-11 17:32:09.0820000',NULL,NULL),
    (667,N'Leave Type',2,234,N'Leave Type Module',0,1,1,'2025-04-11 17:32:39.9780000',NULL,NULL),
    (668,N'Manage',3,667,N'Manage Leave Type',0,1,1,'2025-04-11 17:32:55.7080000',NULL,NULL),
    (669,N'View',3,667,N'View Leave Type',0,1,1,'2025-04-11 17:33:09.9410000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (670,N' Add Previous Year Due Fee',3,252,N' Add Previous Year Due Fee',0,1,1,'2025-04-11 17:37:02.2490000',1,'2025-04-11 18:15:07.2720000'),
    (671,N'View',3,260,N'View Pay Fees',0,1,1,'2025-04-11 17:38:13.4260000',NULL,NULL),
    (672,N'Category',2,268,N'Category Expenses',0,1,1,'2025-04-11 17:40:04.9160000',NULL,NULL),
    (673,N'Manage',3,672,N'Manage Expenses',0,1,1,'2025-04-11 17:40:31.4640000',1,'2025-04-11 17:42:42.1880000'),
    (674,N'Disable And Enable Principals',3,196,N'Disable And Enable Principals',0,1,1,'2025-04-11 17:42:01.2440000',1,'2025-04-11 18:25:34.1800000'),
    (675,N'View',3,672,N'View Category',0,1,1,'2025-04-11 17:43:13.1590000',NULL,NULL),
    (676,N'Manage',3,319,N'Manage Activity Types',0,1,1,'2025-04-11 17:53:40.3330000',NULL,NULL),
    (677,N'View',3,319,N'View Activity Types',0,1,1,'2025-04-11 17:53:56.0000000',NULL,NULL),
    (678,N'Approval And Reject',3,314,N'Approval And Reject Activity',0,1,1,'2025-04-11 17:54:33.9980000',NULL,NULL),
    (679,N'Manage',3,331,N'Manage Razorpay',0,1,1,'2025-04-11 17:58:57.5130000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (680,N'View',3,331,N'View Razorpay',0,1,1,'2025-04-11 17:59:17.8510000',NULL,NULL),
    (681,N'Manage',3,343,N'Manage Books Categories',1,1,1,'2025-04-11 18:09:55.2060000',1,'2025-04-11 18:48:27.1920000'),
    (682,N'View',3,343,N'View Books Categories',1,1,1,'2025-04-11 18:10:21.8140000',1,'2025-04-11 18:48:23.3560000'),
    (683,N'Manage',3,344,N'Manage Books Author',1,1,1,'2025-04-11 18:11:23.1310000',1,'2025-04-11 18:46:51.3880000'),
    (684,N'View',3,344,N'View Book Author',1,1,1,'2025-04-11 18:12:09.8140000',1,'2025-04-11 18:46:55.3230000'),
    (685,N'Manage',3,345,N'Manage Publication',1,1,1,'2025-04-11 18:16:47.1530000',1,'2025-04-11 18:45:40.7600000'),
    (686,N'View',3,345,N'View Books Publication',1,1,1,'2025-04-11 18:17:21.3510000',1,'2025-04-11 18:45:36.2700000'),
    (687,N'View',3,443,N'View Generate Id Card',0,1,1,'2025-04-11 18:55:42.2590000',NULL,NULL),
    (688,N'View',3,448,N'View Student Profile Image Update',0,1,1,'2025-04-11 19:02:38.2080000',NULL,NULL),
    (689,N'Manage',3,476,N'Manage Circular Setting',0,1,1,'2025-04-11 19:07:47.8090000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (690,N'View',3,476,N'View Circular Setting',0,1,1,'2025-04-11 19:08:02.9760000',NULL,NULL),
    (691,N'Manage',3,518,N'Manage Idea Category',0,1,1,'2025-04-11 19:12:14.9600000',NULL,NULL),
    (692,N'View',3,518,N'View Idea Category',0,1,1,'2025-04-11 19:12:30.5360000',NULL,NULL),
    (693,N'Manage',3,549,N'Manage New Chat',0,1,1,'2025-04-14 10:29:28.8520000',NULL,NULL),
    (694,N'View',3,549,N'View New Chat',0,1,1,'2025-04-14 10:30:10.8010000',NULL,NULL),
    (695,N'Manage',3,550,N'Manage Group Chat',0,1,1,'2025-04-14 10:30:53.2860000',NULL,NULL),
    (696,N'View',3,550,N'View Group Chat',0,1,1,'2025-04-14 10:31:10.2730000',1,'2025-04-14 10:31:20.9960000'),
    (697,N'Manage',3,293,N'Manage Redirect To Timing Slot',0,1,1,'2025-04-14 10:56:24.3240000',NULL,NULL),
    (698,N'View',3,293,N'View Redirect To Timing Slot',0,1,1,'2025-04-14 10:56:44.6730000',NULL,NULL),
    (699,N'View',3,295,N'view Redirect To Grade Range',0,1,1,'2025-04-14 14:52:44.2710000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (700,N'Manage',3,295,N'Manage Redirect To Grade Range',0,1,1,'2025-04-14 14:53:01.4590000',NULL,NULL),
    (701,N'Edit',3,542,N'Edit Monthly Study Report',0,1,1,'2025-04-14 15:09:54.2230000',NULL,NULL),
    (702,N'View',3,261,N'View Redirect To Exam Paper',0,1,1,'2025-04-14 15:13:55.0550000',NULL,NULL),
    (703,N'Manage',3,261,N'Manage Redirect To Exam Paper',0,1,1,'2025-04-14 15:14:13.0220000',NULL,NULL),
    (704,N'Manage',3,466,N'Manage Redirect To Hostels Rooms',0,1,1,'2025-04-14 16:35:58.5810000',NULL,NULL),
    (705,N'View',3,466,N'View Redirect To Hostels Rooms',0,1,1,'2025-04-14 16:36:13.8840000',NULL,NULL),
    (706,N'Allocate Hostels Room',2,466,N'Allocate Hostels Room For Redirect To Hostels Rooms',0,1,1,'2025-04-14 16:37:07.6340000',NULL,NULL),
    (707,N'Allocate',3,706,N'Allocate Hostels Room',0,1,1,'2025-04-14 16:37:47.9650000',NULL,NULL),
    (708,N'View',3,706,N'View Allocate Hostels Room',0,1,1,'2025-04-14 16:44:22.9890000',NULL,NULL),
    (709,N'Add Subtopic',2,278,N'Add Subtopic For Cource Topic',0,1,1,'2025-04-14 18:33:16.1330000',NULL,NULL);
    
INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (710,N'Add',3,709,N'Add Subtopic',0,1,1,'2025-04-14 18:33:40.0720000',NULL,NULL),
    (711,N'Edit',3,709,N'Edit Subtopic',0,1,1,'2025-04-14 18:34:08.4690000',NULL,NULL),
    (712,N'Delete',3,709,N'Delete Subtopic',0,1,1,'2025-04-14 18:35:26.2720000',NULL,NULL),
    (713,N'View',3,709,N'View Subtopic',0,1,1,'2025-04-14 18:35:52.8410000',NULL,NULL),
    (714,N'Manage',3,312,N'Manage Receipt Config',0,1,1,'2025-04-15 11:15:58.7590000',NULL,NULL),
    (715,N'View',3,312,N'View Receipt Config',0,1,1,'2025-04-15 11:16:13.3800000',NULL,NULL),
    (716,N'Manage',3,311,N'Manage Transportation Settings',0,1,1,'2025-04-15 11:16:46.6800000',NULL,NULL),
    (717,N'View',3,311,N'View Transportation Settings',0,1,1,'2025-04-15 11:17:04.6800000',NULL,NULL),
    (718,N'Add Fees',2,306,N' Add Fees Transportation',0,1,1,'2025-04-15 11:35:16.5200000',NULL,NULL),
    (719,N'Collect Fees',3,718,N'Collect Fees',0,1,1,'2025-04-15 11:41:03.9140000',NULL,NULL);

INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (720,N'Fees Receipt',2,718,N'Fees Receipt Transportation Fee',0,1,1,'2025-04-15 11:42:22.1490000',1,'2025-04-15 11:47:20.9510000'),
    (721,N'Download',3,720,N'Download Fees Receipt',0,1,1,'2025-04-15 11:43:16.7320000',NULL,NULL),
    (722,N'View Fees Invoice',3,720,N'View Fees Invoice',0,1,1,'2025-04-15 11:44:05.1420000',NULL,NULL),
    (723,N'Cancel',3,720,N'Cancel Fees Receipt',0,1,1,'2025-04-15 11:45:20.1050000',NULL,NULL),
    (724,N'Revert',3,720,N'Revert Fees Receipt',0,1,1,'2025-04-15 11:45:48.6280000',NULL,NULL),
    (725,N'View',3,720,N'View Fees Receipt',0,1,1,'2025-04-15 11:50:59.8190000',NULL,NULL),
    (726,N'Addition Deduction',3,645,N'Addition Deduction For Fee Collection',0,1,1,'2025-04-15 16:41:37.3730000',NULL,NULL),
    (727,N'Convert to manual fees',3,645,N'Convert to manual fees For Fee Collection',0,1,1,'2025-04-15 16:42:19.6020000',NULL,NULL),
    (728,N'Cancel',3,645,N'Cancel Fee Collection',0,1,1,'2025-04-15 18:21:14.4660000',NULL,NULL),
    (729,N'Collect Fees',2,645,N'Collect Fees For Fee Collection',0,1,1,'2025-04-15 18:22:28.5620000',NULL,NULL);
    
INSERT [dbo].[Module] 
    ([Id], [Name], [Type], [ParentId], [Description], [IsDeleted], [Status], [CreatedBy], [CreatedOn], [UpdatedBy], [UpdatedOn]) 
VALUES
    (730,N'Manage',3,729,N'manage Collect Fees',0,1,1,'2025-04-15 18:23:39.0870000',NULL,NULL),
    (731,N'View',3,729,N'View Collect Fees',0,1,1,'2025-04-15 18:24:02.2240000',NULL,NULL),
    (732,N'Fees Receipt',2,645,N'Fees Receipt Module',0,1,1,'2025-04-15 18:24:50.4710000',NULL,NULL),
    (733,N'Download Invoice',3,732,N'Download Invoice For Fees Receipt',0,1,1,'2025-04-15 18:26:01.8920000',NULL,NULL),
    (734,N'View Fees Invoice',3,732,N'View Invoice For Fees Receipt',0,1,1,'2025-04-15 18:26:49.2150000',NULL,NULL),
    (735,N'Cancel Invoice',3,732,N'Cancel Invoice For Fees Receipt',0,1,1,'2025-04-15 18:27:30.8720000',NULL,NULL),
    (736,N'Redirect To TimingSet Allocation ',3,88,N'Redirect To TimingSet Allocation  For Timetable',0,1,1,'2025-05-06 13:25:27.5010000',NULL,NULL),
    (737,N'View Assignments',3,112,N'View Assignments Rights For Assignments',0,1,1,'2025-05-08 15:07:34.4800000',1,'2025-05-09 11:04:00.6000000'),
    (738,N'Change topic status',3,583,N'Change topic status for rights view chapters ',0,1,1,'2025-05-08 15:13:37.8950000',1,'2025-05-08 15:16:01.9620000');

ALTER TABLE [dbo].[Module] WITH CHECK ADD CONSTRAINT [FK_Module_Module_ParentId]
FOREIGN KEY([ParentId]) REFERENCES [dbo].[Module] ([Id]);

SET IDENTITY_INSERT [dbo].[Module] OFF