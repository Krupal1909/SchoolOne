//  ref  -   https://stackoverflow.com/questions/8595509/how-do-you-share-constants-in-nodejs-modules#:~:text=When%20you%20declare%20a%20constant,js%20program.

// Use constant in other file like below
// var constants = require('./constants');
// console.log(constants.MY_CONSTANT); // 'some value'

module.exports = Object.freeze({
    bcryptConfig: {
        round: 1,
    },
    jwtConfig: {
        algorithm: 'HS256',
        secretKey: '@pp$@l3$!~c*Γα┤╒',
    },

    // common
    ERR_ENTITY_DUPLICATION: 'Duplication of Entity!',
    ERR_ENTITY_CHAT_DUPLICATION: 'Group name is already exits!',
    ERR_NO_DATA_FOUND: 'No data found!',
    ERR_NO_FILE_FOUND: 'No file found!',
    ERR_DATES_CONFLICTED_WITH_DATABASE: "Date range conflicting with Database's dates!",
    ERR_START_DATE_END_DATE: 'Start date can not be greater than End date!',
    ERR_START_TIME_END_TIME: 'Start time can not be greater than End time!',
    ERR_TIMES_CONFLICTED_WITH_DATABASE: "Time range conflicting with Database's times!",
    NO_PROFILE_IMG_URL: 'https://t3.ftcdn.net/jpg/03/46/83/96/360_F_346839683_6nAPzbhpSkIpb8pmAwufkC7c5eD7wYws.jpg',
    ERR_CONTACT_ADMIN: 'Operation denied, Please contact your administrator!',
    ERR_NO_PERMISSION: 'You do not have the necessary permissions.',

    // Notification Module
    MODULE_TIMETABLE: 'Timetable',
    MODULE_PTM: 'PTM',
    MODULE_SYLLABUS: 'Syllabus',
    MODULE_STUDY_MATERIAL: 'Study Material',
    MODULE_ASSIGNMENTS: 'Assignments',
    MODULE_ASSIGNMENTS_REMARKS: 'Assignments Remarks',
    MODULE_EXAMS: 'Exams',
    MODULE_EXAM_MARK: 'Exam Mark',
    MODULE_LEAVE_APPROVAL: 'Leave To Approve',
    MODULE_HOLIDAY: 'Holiday',
    MODULE_RESULT_CONFIGURATION: 'Result Configurations',
    MODULE_BOOK_ISSUE: 'Book Issue',
    MODULE_MANUAL_ATTENDANCE: 'Manual Attendance',
    MODULE_FUNCTION: 'Functions',
    MODULE_SEMINAR: 'Activity',
    MODULE_OBSERVATION: 'Observations',
    MODULE_TASK: 'Task',
    MODULE_PURCHASE_ORDER: 'Purchase Orders',
    MODULE_COMPLAINTS: 'Complaints',
    MODULE_EMAIL: 'Mail',
    MODULE_FEEDBACK: 'Feedbacks',
    MODULE_OPINION_POLL: 'Opinion Polls',
    MODULE_CO_CURRICULAR_ACTIVITIES: 'Co-Curricular Activities',
    MODULE_DOCUMENT: 'Document',
    MODULE_SUPERSTAR: 'SuperStar',
    MODULE_MEDICAL_ADMINISTRATOR: 'Medical Administration',
    MODULE_TIMETABLE_UPLOADED: 'Timetable Upload',
    MODULE_RESERVATION_FORM_CREATED: 'Reservation Form',
    MODULE_GALLERY_CREATED: 'Gallery',
    MODULE_FOOD_MENU: 'Food Menu',
    MODULE_CIRCULAR: 'Circular',
    MODULE_DISCUSSION_FORUM: 'Discussion Forum',
    MODULE_MONTHLY_STUDY_REPORT: 'Monthly Study Report',
    MODULE_MONTHLY_HEALTH_REPORT: 'Monthly Health Report',

    INVALID_REQ_DATA: 'Invalid Request Data!',
    REF_ENTITY_NOTIFICATION_EVENT: 'notificationEvent',
    // Notification Type
    NOTIFICATION_EVENT: 'Event',
    NOTIFICATION_CIRCULAR: 'Circular',
    NOTIFICATION_SURVEY: 'Survey',
    NOTIFICATION_PTM: 'PTM',
    NOTIFICATION_LOG: 'Log',
    // Notification Event names
    NOTIFICATION_TIMETABLE_UPDATE: 'Timetable Updated',
    NOTIFICATION_SYLLABUS_CREATED: 'Syllabus Created',
    NOTIFICATION_STUDY_MATERIAL_UPLOADED: 'Study Material Uploaded',
    NOTIFICATION_ASSIGNMENT_ADDED: 'Assignment Added',
    NOTIFICATION_ASSIGNMENT_REMARKS_ADDED: 'Assignment Remarks Added',
    NOTIFICATION_EXAM_SCHEDULED: 'Exam Scheduled',
    NOTIFICATION_EXAM_CANCELLED: 'Exam Cancelled',
    NOTIFICATION_EXAM_MARK_UPDATED: 'Exam Mark Updated',
    NOTIFICATION_DOCUMENT_CREATED: 'Document Created',
    NOTIFICATION_CIRCULAR_CREATED: 'Circular Created',
    NOTIFICATION_CIRCULAR_APPROVED: 'Circular Approved',
    NOTIFICATION_MEDICAL_ADMINISTRATOR_CREATED: 'Medical Administration Created',
    NOTIFICATION_TIMETABLE_UPLOADED: 'Timetable Uploaded',
    NOTIFICATION_SUPERSTAR_CREATED: 'SuperStar Created',
    NOTIFICATION_RESERVATION_FORM_CREATED: 'Reservation Form Created',
    NOTIFICATION_GALLERY_CREATED: 'Gallery Created',
    NOTIFICATION_FOOD_MENU_CREATED: 'Food Menu Created',
    NOTIFICATION_OPINION_POLL_CREATED: 'Opinion Poll Created',
    NOTIFICATION_SURVEY_CREATED: 'Survey Created',
    NOTIFICATION_PTM_CREATED: 'PTM Created',
    NOTIFICATION_DISCUSSION_FORUM_CREATED: 'Discussion Forum Created',
    NOTIFICATION_DISCUSSION_FORUM_COMMENT_CREATED: 'Discussion Forum comment Created',
    NOTIFICATION_DISCUSSION_FORUM_STATUS_CHANGED: 'Discussion Forum Status Changed',
    NOTIFICATION_MONTHLY_STUDY_REPORT_CREATED: 'Monthly Study Report Created',
    NOTIFICATION_MONTHLY_HEALTH_REPORT_CREATED: 'Monthly Health Report Created',
    NOTIFICATION_COMPLAINT_STATUS_CHANGED: 'Complaint Status Changed',
    NOTIFICATION_TIMELINE_LIKE: 'Timeline Like',
    NOTIFICATION_TIMELINE_COMMENT: 'Timeline Comment',

    // WorkFlow Entity Names
    WORKFLOW_ENTITY_EXAM: 'Exam',
    WORKFLOW_ENTITY_EXAM_MARK: 'ExamMark',
    WORKFLOW_ENTITY_CLIENT_QUERY: 'ClientQuery',
    WORKFLOW_ENTITY_COMPLAINT: 'Complaint',
    WORKFLOW_ENTITY_COMPLAINT_COMMENT: 'Complaint Comment',
    WORKFLOW_ENTITY_TASK: 'Task',
    WORKFLOW_ENTITY_LEAVE: 'Leave',
    WORKFLOW_ENTITY_ACTIVITY: 'Activity',
    WORKFLOW_ENTITY_PTM: 'Ptm',
    WORKFLOW_ENTITY_ASSIGNMENT: 'Assignment',

    // WorkFlow Status
    WORKFLOW_STATUS_TO_DO: 'To Do',
    WORKFLOW_STATUS_IN_PROGRESS: 'In Progress',
    WORKFLOW_STATUS_ON_HOLD: 'On Hold',
    WORKFLOW_STATUS_DONE: 'Done',
    WORKFLOW_STATUS_CANCELLED: 'Cancelled',
    WORKFLOW_STATUS_DUPLICATE: 'Duplicate',
    WORKFLOW_STATUS_PENDING: 'Pending',
    WORKFLOW_STATUS_SCHEDULED: 'Scheduled',
    WORKFLOW_STATUS_SUBMITTED: 'Submitted',
    WORKFLOW_STATUS_NOT_SUBMITTED: 'Not Submitted',
    WORKFLOW_STATUS_IMPROPER: 'Improper',
    WORKFLOW_STATUS_SUBMITTED_BUT_NOT_COMPLETE: 'Incomplete',
    WORKFLOW_STATUS_SUBMITTED_WITH_DOUBTS: 'Submitted with Doubts',
    WORKFLOW_STATUS_SUBMITTED_LATE: 'Submitted Late',
    WORKFLOW_STATUS_NOT_ATTEMPTED: 'Not Attempted',
    WORKFLOW_STATUS_ATTEMPTED: 'Attempted',
    WORKFLOW_STATUS_APPROVED: 'Approved',

    // Table Names
    TABLE_Institute: 'Institute',
    TABLE_Branch: 'Branch',
    TABLE_Principal: 'Principal',
    TABLE_Admin: 'Admin',
    TABLE_Faculty: 'Faculty',
    TABLE_Student: 'Student',
    TABLE_Admission: 'Admission',
    TABLE_InventoryStoreCategory: 'InventoryStoreCategory',
    TABLE_InventoryStoreType: 'InventoryStoreType',
    TABLE_InventoryStore: 'InventoryStore',
    TABLE_InventoryItemCategory: 'InventoryItemCategory',
    TABLE_InventoryItem: 'InventoryItem',
    TABLE_InventoryItemRequest: 'InventoryItemRequest',
    TABLE_InventoryItemRequestMapping: 'InventoryRequestItemMapping',
    TABLE_InventoryPO: 'InventoryPO',
    TABLE_InventoryPOMapping: 'InventoryPOItemMapping',
    TABLE_InventoryGRN: 'InventoryGRN',
    TABLE_InventorySupplier: 'InventorySupplier',
    TABLE_InventorySupplierType: 'InventorySupplierType',
    TABLE_AssignmentType: 'AssignmentType',
    TABLE_Assignment: 'Assignment',
    TABLE_AssignmentSubmitted: 'AssignmentSubmitted',
    TABLE_AssignmentHistory: 'AssignmentHistory',
    TABLE_Hostel: 'Hostel',
    TABLE_HostelRoom: 'HostelRoom',
    TABLE_VisitorLogs: 'VisitorLogs',
    TABLE_Notes: 'Notes',
    TABLE_NoticeBoard: 'NoticeBoard',
    TABLE_Calendar: 'Calendar',
    TABLE_Agent: 'Agent',
    TABLE_AgentCategory: 'AgentCategory',
    TABLE_Holiday: 'Holiday',
    TABLE_Driver: 'Driver',
    TABLE_AdditionDeductionSet: 'AdditionDeductionSet',
    TABLE_AdditionDeduction: 'AdditionDeduction',
    TABLE_Payslip: 'Payslip',
    TABLE_Exam: 'Exam',
    TABLE_ExamType: 'ExamType',
    TABLE_AttendanceStatus: 'AttendanceStatus',
    TABLE_UserProfile: 'UserProfile',
    TABLE_UserDocuments: 'UserDocument',
    TABLE_LeaveManagement: 'LeaveManagement',
    TABLE_Function: 'FunctionDetails',
    TABLE_Books: 'BookDetails',
    TABLE_Book: 'Book',
    TABLE_Book_Issue: 'BookIssue',
    TABLE_BookPublication: 'BookPublication',
    TABLE_BookAuthor: 'BookAuthor',
    TABLE_BookCategory: 'BookCategory',
    TABLE_BookTransaction: 'BookTransaction',
    TABLE_BookReview: 'BookReview',
    TABLE_Task: 'Task',
    TABLE_Qualification: 'Qualification',
    TABLE_DepartmentalWork: 'DepartmentalWork',
    TABLE_AcademicYear: 'AcademicYear',
    TABLE_Section: 'Section',
    TABLE_Subject: 'Subject',
    TABLE_Class: 'Class',
    TABLE_Plan: 'Plan',
    TABLE_TimingSet: 'TimingSet',
    TABLE_TimingSetAllocation: 'TimingSetAllocation',
    TABLE_Timetable: 'Timetable',
    TABLE_Syllabus: 'Syllabus',
    TABLE_Discount: 'Discount',
    TABLE_FeesType: 'FeesType',
    TABLE_Fees: 'Fees',
    TABLE_FeesPayment: 'FeesPayment',
    TABLE_ClassRoom: 'ClassRoom',
    TABLE_TaskType: 'TaskType',
    TABLE_LeaveType: 'LeaveType',
    TABLE_ActivityType: 'ActivityType',
    TABLE_Location: 'Location',
    TABLE_Board: 'Board',
    TABLE_School: 'School',
    TABLE_Bank: 'Bank',
    TABLE_CasteCategory: 'CasteCategory',
    TABLE_ExpenseCategory: 'ExpenseCategory',
    TABLE_Religion: 'Religion',
    TABLE_ResultConfiguration: 'ResultConfiguration',
    TABLE_ChatGroup: 'ChatGroup',
    TABLE_ReportCardConfig: 'ReportCardConfig',
    TABLE_AcademicBranch: 'AcademicBranch',
    TABLE_House: 'House',
    TABLE_GalleryCategory: 'GalleryCategory',
    TABLE_CalendarCategory: 'CalendarCategory',
    TABLE_MENU: 'Menu',
    TABLE_FeesCategory: 'FeesCategory',



    // Kendo grid Names
    GRID_STUDENT: 'StudentGrid',
    GRID_PRINCIPAL: 'PrincipalGrid',
    GRID_ADMIN: 'AdminGrid',
    GRID_ADMISSION: 'AdmissionGrid',
    GRID_BUS: 'BusesGrid',
    GRID_FACULTY: 'FacultyGrid',
    GRID_ASSIGNMENT: 'AssignmentGrid',
    GRID_EXAM: 'ExamGrid',
    GRID_EXAM_MARK: 'ExamMarkGrid',
    GRID_ATTENDANCE: 'AttendanceGrid',
    GRID_STUDY_REPORTS: 'StudyReportGridSettings',

    // Audit Log Module names
    AUDIT_MODULE_ADMIN: 'Admin User',
    AUDIT_MODULE_AGENT: 'Agent User',
    AUDIT_MODULE_AGENT_CATEGORY: 'Agent Category',
    AUDIT_MODULE_ADMISSION: 'Admission Inquiry',
    AUDIT_MODULE_OTHER_INQUIRY: 'Other Inquiry',
    AUDIT_MODULE_BUSES: 'Buses',
    AUDIT_MODULE_BUS_STOPS: 'Bus Stops',
    AUDIT_MODULE_ASSIGNMENT_TYPE: 'Assignment Type',
    AUDIT_MODULE_ASSIGNMENT: 'Assignment',
    AUDIT_MODULE_ASSIGNMENT_REPORT: 'Assignment Report',
    AUDIT_MODULE_ASSIGNMENT_SUBMISSION: 'Assignment Submission',
    AUDIT_MODULE_ASSIGNMENT_HISTORY: 'Assignment History',
    AUDIT_MODULE_BEACON_GATEWAY: 'Beacon Gateway',
    AUDIT_MODULE_BEACON: 'Beacon Data',
    AUDIT_MODULE_ATTENDANCE: 'Attendance',
    AUDIT_MODULE_ATTENDANCE_CONFIG: 'Attendance Config',
    AUDIT_MODULE_TRANSPORTER_SETTING: 'Transporter Setting',
    AUDIT_MODULE_ATTENDANCE_STATUS: 'Attendance Status',
    AUDIT_MODULE_BRANCH: 'Branch',
    AUDIT_MODULE_CALENDAR: 'Calendar Event',
    AUDIT_MODULE_EVENT: 'Event',
    AUDIT_MODULE_CERTIFICATE: 'Certificate',
    AUDIT_MODULE_CERTIFICATE_HISTORY: 'Certificate History',
    AUDIT_MODULE_CLASS: 'Class',
    AUDIT_MODULE_EXPENSE_CATEGORY: 'Expense Category',
    AUDIT_MODULE_SYLLABUS: 'Syllabus',
    AUDIT_MODULE_DAILY_EXPENSE: 'Daily Expense',
    AUDIT_MODULE_DAILY_INCOME: 'Daily Income',
    AUDIT_MODULE_DOCUMENT_TYPE: 'Document Type',
    AUDIT_MODULE_DOCUMENT: 'Document',
    AUDIT_MODULE_DRIVER: 'Driver',
    AUDIT_MODULE_EMAIL_TEMPLATE: 'Email Template',
    AUDIT_MODULE_SEMINAR: 'Seminar & Workshop',
    AUDIT_MODULE_WHATSAPP: 'Whatsapp',
    AUDIT_MODULE_EXAM: 'Exam',
    AUDIT_MODULE_EXAM_TYPE: 'Exam Type',
    AUDIT_MODULE_EXAM_MARK: 'Exam Mark',
    AUDIT_MODULE_EXAM_ANSWER_PAPER: 'Exam Answer Paper',
    AUDIT_MODULE_EXAM_QUESTION: 'Exam Question',
    AUDIT_MODULE_EXAM_QUESTION_PAPER: 'Exam Question Paper',
    AUDIT_MODULE_FACULTY: 'Faculty',
    AUDIT_MODULE_USER_FEEDBACK: 'User Feedback',
    AUDIT_MODULE_FEEDBACK: 'Feedback',
    AUDIT_MODULE_FEES_TYPE: 'Fees Type',
    AUDIT_MODULE_FEES: 'Fees',
    AUDIT_MODULE_FEES_REPORT: 'Fees Report',
    AUDIT_MODULE_STUDENT_FEES_REPORT: 'Student Fees Report',
    AUDIT_MODULE_FEES_CONFIG: 'Fees Config',
    AUDIT_MODULE_TRANSPORT_FEES_CONFIG: 'Transport Fees Config',
    AUDIT_MODULE_ADMISSION_FORM_CONFIG: 'Admission Form Config',
    AUDIT_MODULE_FEES_PAYMENT: 'Fees Payment',
    AUDIT_MODULE_DISCOUNT: 'Discount',
    AUDIT_MODULE_FUNCTION: 'Function',
    AUDIT_MODULE_GRADE_SET: 'Grade Set',
    AUDIT_MODULE_GRADE_RANGE: 'Grade Range',
    AUDIT_MODULE_HOLIDAY: 'Holiday',
    AUDIT_MODULE_HOSTEL: 'Hostel',
    AUDIT_MODULE_HOSTEL_ROOM: 'Hostel Room',
    AUDIT_MODULE_ICARD: 'ICard',
    AUDIT_MODULE_HALL_TICKET: 'Hall Ticket',
    AUDIT_MODULE_INSTITUTE: 'Institute',
    AUDIT_MODULE_RAZORPAY: 'RazorPay Credential',
    AUDIT_MODULE_VISITOR_LOG: 'Visitor Log',
    AUDIT_MODULE_USER: 'User',
    AUDIT_MODULE_TIMING_SET: 'Timing Set',
    AUDIT_MODULE_TIMING_SET_ALLOCATION: 'Timing Set Allocation',
    AUDIT_MODULE_TIMINGS: 'Timings',
    AUDIT_MODULE_TIMETABLE: 'Timetable',
    AUDIT_MODULE_SUBJECT: 'Subject',
    AUDIT_MODULE_COURSE: 'Course',
    AUDIT_MODULE_FAQ: 'Course FAQ',
    AUDIT_MODULE_COURSE_STUDY_MATERIAL: 'Course Study Material',
    AUDIT_MODULE_COURSE_TOPIC: 'Course Topic',
    AUDIT_MODULE_COURSE_SUB_TOPIC: 'Course Subtopic',
    AUDIT_MODULE_STUDENT: 'Student',
    AUDIT_MODULE_VACANCY: 'Vacancy',
    AUDIT_MODULE_STAFF_APP: 'Staff Application',
    AUDIT_MODULE_SECTION: 'Section',
    AUDIT_MODULE_RESULT_CONFIG: 'Result Configuration',
    AUDIT_MODULE_RESULT: 'Result',
    AUDIT_MODULE_PRINCIPAL: 'Principal',
    AUDIT_MODULE_PAYSLIP: 'Payslip',
    AUDIT_MODULE_ADD_DED_SET: 'Addition Deduction Set',
    AUDIT_MODULE_ADD_DED: 'Addition Deduction',
    AUDIT_MODULE_NOTE: 'Note',
    AUDIT_MODULE_MEETING: 'Meeting',
    AUDIT_MODULE_SUPPLIER_TYPE: 'Supplier Type',
    AUDIT_MODULE_SUPPLIER: 'Supplier',
    AUDIT_MODULE_STORE_CAT: 'Store Category',
    AUDIT_MODULE_STORE_TYPE: 'Store Type',
    AUDIT_MODULE_STORE: 'Store',
    AUDIT_MODULE_ITEM_REQUEST: 'Item Request',
    AUDIT_MODULE_PO: 'Purchase Order',
    AUDIT_MODULE_GRN: 'Goods Receive Note',
    AUDIT_MODULE_INV_REPORT: 'Inventory Report',
    AUDIT_MODULE_ITEM_CAT: 'Item Category',
    AUDIT_MODULE_ITEM: 'Item',
    AUDIT_MODULE_BILLING_INVOICE: 'Billing Invoice',
    AUDIT_MODULE_BOOK: 'Book',
    AUDIT_MODULE_BOOK_PUBLICATION: 'Book Publication',
    AUDIT_MODULE_BOOK_AUTHOR: 'Book Author',
    AUDIT_MODULE_BOOK_Issue: 'Book Issue',
    AUDIT_MODULE_BOOK_CATEGORY: 'Book Category',
    AUDIT_MODULE_BOOK_TRANSACTION: 'Book Transaction',
    AUDIT_MODULE_BOOK_REVIEW: 'Book Review',
    AUDIT_MODULE_QUALIFICATION: 'Qualification',
    AUDIT_MODULE_ACADEMIC_YEAR: 'Academic Year',
    AUDIT_MODULE_PLAN: 'Plan',
    AUDIT_MODULE_CLASS_ROOM: 'Class Room',
    AUDIT_MODULE_SETTING: 'Setting',
    AUDIT_MODULE_NOTIFICATION_CONFIG: 'Notification Setting',
    AUDIT_MODULE_CLIENT_QUERY: 'Client Query',
    AUDIT_MODULE_COMPLAINT: 'Complaint',
    AUDIT_MODULE_TASK_TYPE: 'Task Type',
    AUDIT_MODULE_TASK: 'Task',
    AUDIT_MODULE_LEAVE_TYPE: 'Leave Type',
    AUDIT_MODULE_LEAVE: 'Leave',
    AUDIT_MODULE_PTM: 'PTM',
    AUDIT_MODULE_ACTIVITY: 'Activity',
    AUDIT_MODULE_ACTIVITY_TYPE: 'Activity Type',
    AUDIT_MODULE_APP_BANNER: 'App Banner',
    AUDIT_MODULE_IMAGE_TEMPLATE: 'Image Template',
    AUDIT_MODULE_TEMPLATE_CATEGORY: 'Template Category',
    AUDIT_MODULE_POST: 'App Post',
    AUDIT_MODULE_POST_COMMENT: 'Post Comment',
    AUDIT_MODULE_POST_LIKE: 'Post Like',
    AUDIT_MODULE_SAVED_POST: 'Saved Post',
    AUDIT_MODULE_CASTE_CATEGORY: 'Cast Category',
    AUDIT_MODULE_RELIGION: 'Religion',
    AUDIT_MODULE_LOCATION: 'Location',
    AUDIT_MODULE_BOARD: 'Board',
    AUDIT_MODULE_SCHOOL: 'School',
    AUDIT_MODULE_BANK: 'Bank',
    AUDIT_MODULE_REPORT: 'Report',
    AUDIT_MODULE_REPORT_CARD_CONFIG: 'Report card config',
    AUDIT_MODULE_TRANSPORT_FEES_PAYMENT: 'Transport Fees Payment',
    AUDIT_MODULE_BRANCH_CRON_CONFIG: 'Branch Cron Config',
    AUDIT_MODULE_STUDY_MATERIAL: 'Study Material',
    AUDIT_MODULE_DEPARTMENTAL_WORK: 'Departmental Work',
    AUDIT_MODULE_COMPLAINT_COMMENT: 'Complaint Comment',
    AUDIT_MODULE_STUDENT_BULK_PROFILE_UPDATE: 'Student Bulk Profile Update',
    AUDIT_MODULE_NOTICE_BOARD: 'Notice Board',
    AUDIT_MODULE_OPINION_POLL: 'Opinion Polls',
    AUDIT_MODULE_OPINION_ANSWER: 'Opinion Answer',
    AUDIT_MODULE_TIMING_SLOT: 'Timing Slot',
    AUDIT_MODULE_STUDENT_ASSESSMENT: 'Student Assessment',
    AUDIT_MODULE_STUDENT_LOGS: 'Student Logs',
    AUDIT_MODULE_CHAT_GROUP: 'Chat Group',
    AUDIT_MODULE_USER_REMINDER: 'UserReminder',
    AUDIT_MODULE_LANGUAGE: 'Language',
    AUDIT_MODULE_LABEL: 'Label',
    AUDIT_MODULE_TRANSLATION: 'Translation',
    AUDIT_MODULE_EMERGENCY_NUMBER: 'Emergency Number',
    AUDIT_MODULE_IDEA_CATEGORY: 'Idea Category',
    AUDIT_MODULE_IDEAS: 'Ideas',
    AUDIT_MODULE_REACTIONS: 'Reactions',
    AUDIT_MODULE_DOCUMENT_CATEGORY: 'Document Category',
    AUDIT_MODULE_BUY_AND_SELL_CATEGORY: 'Buy And Sell Category',
    AUDIT_MODULE_BUY_AND_SELL_SUB_CATEGORY: 'Buy And Sell Sub-Category',
    AUDIT_MODULE_LOST_AND_FOUND: 'Lost And Found',
    AUDIT_MODULE_BUY_AND_SELL: 'Buy And Sell',
    AUDIT_MODULE_CUSTOMER: 'Customer',
    AUDIT_MODULE_PAYMENT: 'Payment',
    AUDIT_MODULE_DISCUSSION_FORUM: 'Discussion Forum',
    AUDIT_MODULE_HEALTH_DETAILS: 'Health Details',
    AUDIT_MODULE_GUARDIAN_DETAILS: 'Guardian Details',
    AUDIT_MODULE_TIMETABLE_UPLOAD: 'Timetable Upload',
    AUDIT_MODULE_BANK_ACCOUNT_TYPE: 'Bank Account Type',
    AUDIT_MODULE_BANK_ACCOUNT: 'Bank Account',
    AUDIT_MODULE_OTHER_ADDRESS: 'Other Address',
    AUDIT_MODULE_SCHOOL_AUTHORITIES: 'School Authorities',
    AUDIT_MODULE_GALLERY_CATEGORY: 'Gallery Category',
    AUDIT_MODULE_GALLERY: 'Gallery',
    AUDIT_MODULE_SUPPORT: 'Support',
    AUDIT_MODULE_MONTHLY_STUDY_REPORT: 'Monthly Study Report',
    AUDIT_MODULE_MONTHLY_HEALTH_REPORT: 'Monthly Health Report',
    AUDIT_MODULE_SHARE_V_CARD: 'Share V Card',
    AUDIT_MODULE_FEEDBACK_QUESTION: 'Feedback Question',
    AUDIT_MODULE_RESERVATION_FORM: 'Reservation Form',
    AUDIT_MODULE_ACADEMIC_BRANCH: 'Academic Branch',
    AUDIT_MODULE_STUDENT_ACHIEVEMENT: 'Student Achievement',
    AUDIT_MODULE_STUDENT_EDUCATION: 'Student Education',
    AUDIT_MODULE_STUDENT_PAST_EXPERIENCE: 'Student Past Experience',
    AUDIT_MODULE_COMPLAINT_CATEGORY: 'Complaint Category',
    AUDIT_MODULE_USER_PROFESSIONAL_DETAILS: 'User Professional Details',
    AUDIT_MODULE_BUSINESS_TYPE: 'Business Type',
    AUDIT_MODULE_USER_SOCIAL_MEDIA: 'Social Media',
    AUDIT_MODULE_INCOME_EXPENSE_CATEGORY: 'Income Expense Category',
    AUDIT_MODULE_BALANCE_SHEET: 'Balance Sheet',
    AUDIT_MODULE_BALANCE_SHEET_TRANSACTION: 'Balance Sheet Transaction',
    AUDIT_MODULE_NEW_EVENT: 'New Event',

    // Location
    LOCATION_CREATED: 'Location created successfully!',
    LOCATION_UPDATED: 'Location updated successfully!',
    LOCATION_DELETED: 'Location deleted successfully!',
    LOCATION_BULK_DELETED: 'Locations deleted successfully!',
    ERR_LOCATION_ASSSOCIATE_CLASS_ROOM: 'Location associated with Class Room - "CLASS_ROOM"',
    ERR_ACADEMIC_BRANCH_ASSSOCIATE_LOCATION: 'Academic Branch associated with Location - "LOCATION"',
    ERR_LOCATION_EXIST: 'Location name "NAME" is already exist!',
    ERR_LOCATION_CODE_EXIST: 'Location code "CODE" is already exist!',


    ERR_LOCATION_ASSSOCIATE_STUDENT: 'Location associated with Student - "STUDENT"',
    ERR_LOCATION_ASSSOCIATE_FACULTY: 'Location associated with Faculty - "FACULTY"',
    ERR_LOCATION_ASSOCIATE_ADMIN: 'Location associated with Admin - "ADMIN"',
    ERR_INVALID_LOCATION: 'Location name "NAME" is invalid!',

    // Settings
    SETTING_AssessmentExamPercentage: 'AssessmentExamPercentage',
    SETTING_AssessmentAssignmentPercentage: 'AssessmentAssignmentPercentage',
    SETTING_AssessmentAttendancePercentage: 'AssessmentAttendancePercentage',
    SETTING_AttendanceType: 'AttendanceType',
    SETTING_StudentNonConsiderationPeriodForReportInDays: 'StudentNonConsiderationPeriodForReportInDays',

    // RazorPay Messages
    RAZORPAY_CREDENTIAL_UPDATED: 'RazorPay Credential updated successfully!',
    ERR_ONLINE_FEES_NOT_ENABLED: 'Online Fees Payment is not enabled for this Institute!',
    RAZORPAY_PAYMENT_NOT_FOUND: 'Razorpay Payment not found',
    PROCESSING_ORDER_ONLY: 'Only Processing Orders can be considered',

    // Permission Names
    PER_ACCESS_READ: 'r',
    PER_ACCESS_WRITE: 'w',
    PER_ACCESS_NONE: 'n',
    PER_CAN_VIEW_CONFIDENTIAL_USER_DETAILS: 'Can View Confidential User Details',
    PER_MANAGE_TIMETABLE: 'Manage Timetable',
    PER_MANAGE_SYLLABUS: 'Manage Syllabus',
    PER_MANAGE_STUDY_MATERIAL: 'Manage Study Material',
    PER_UPLOAD_STUDY_MATERIAL: 'Upload Study Material',
    PER_DOWNLOAD_STUDY_MATERIAL: 'Download Study Material',
    PER_MANAGE_ASSIGNMENT: 'Manage Assignment',
    PER_UPLOAD_ASSIGNMENT: 'Upload Assignment',
    PER_MANAGE_EXAM: 'Manage Exam',
    PER_GIVE_EXAM: 'Give Exam',
    PER_MANAGE_MARKS: 'Manage Marks',
    PER_MANAGE_EVENT: 'Manage Event',
    PER_MANAGE_ACTIVITY: 'Manage Activity',
    PER_MANAGE_SEMINAR_WORKSHOP: 'Manage Seminar And Workshops',
    PER_MANAGE_RESERVATION_FORM: 'Manage Reservation Form',

    // RazorPay
    RAZORPAY_API_KEY: 'rzp_test_p6ioN3jz2PwpTt',
    RAZORPAY_API_KEY_SECRET: 'E8MEh9IR95aSnQ7fT0XPsj3q',
    RAZORPAY_MERCHANT_ID: 'GmnuTuu9uyB9rd',
    RAZORPAY_CURRENCY_INR: 'INR',

    // Gradeset
    GRADE_SET_CREATED: 'Grade-set created successfully',
    GRADE_SET_UPDATED: 'Grade-set updated successfully',
    GRADE_SET_DELETED: 'Grade-set deleted successfully',
    GRADE_RANGE_CREATED: 'Grade range created successfully',
    GRADE_RANGE_UPDATED: 'Grade range updated successfully',
    GRADE_RANGE_DELETED: 'Grade range deleted successfully',
    ERR_REMOVE_GRADESET: 'There are exams associated with this grade set. Please first delete them and try again',
    GRADE_TITLE_DUPLICATE: 'Grade with same title already created!',
    GRADE_RANGE_CONFLICT: 'Grade range conflict with existing one!',
    ERR_GRADE_SET_NOT_FOUND: 'Grade Set not found!',

    // Email
    EMAIL_SEND_SUCCESS: 'Email send Successfully',
    EMAIL_UPDATED_SUCCESS: 'Email updated Successfully',

    // Beacon gateway
    BEACON_GATEWAY_CREATED: 'Beacon Gateway Created',
    BEACON_GATEWAY_DELETED: 'Beacon Gateway Deleted',
    BEACON_GATEWAY_UPDATED: 'Beacon Gateway Updated',
    MACADDRESS_REQUIRED: 'Mac Address Required',
    TIMESTAMP_REQUIRED: 'TimeStamp Required',

    // Branch
    BRANCH_NAME_REQUIRED: 'Branch Name Required',
    BRANCH_EMAIL_REQUIRED: 'Branch Email Required',
    BRANCH_CONTACTNUMBER_REQUIRED: 'Branch Contact Number Required',
    BRANCH_CREATION_SUCCESS: 'Branch Successfully Created',
    BRANCH_UPDATION_SUCCESS: 'Branch Successfully Updated',
    BRANCH_GET_SUCCESS: 'Get Branch details successfully',
    BRANCHID_NOT_FOUND: 'Branch Id not found',
    BRANCH_DELETE: 'Branch Deleted',
    SUCCESS_BRANCH_SETUP_ASSISTANT_DATA_UPDATED: 'Setup Assistant data updated successfully!',
    SUCCESS_BRANCH_SETUP_ASSISTANT_DATA_GET: 'Setup Assistant data get successfully!',
    // Fees
    FEES_REQUIRED: 'Fees Required',
    FEES_CREATION_SUCCESS: 'Fees Successfully Created',
    FEES_CATEGORY_CREATION_SUCCESS: 'Fees Category Successfully Created',
    FEES_UPDATION_SUCCESS: 'Fees Successfully Updated',
    FEES_DELETE: 'Fees Deleted',
    FEES_RAZORPAY_ORDER_CREATE: 'Fees order created successfully',
    ERR_FEES_ALREADY_PAID: 'Fees already paid!',
    FEES_ORDER_CREATED: 'Fees order created successfully!',
    FEES_PAYMENT_SUCCESS: 'Fees paid successfully!',
    FEES_PAYMENT_FAILED: 'Fees payment failed, Please try again!',
    FEES_COLLECTED: 'Fees collected successfully!',
    FEES_CANCELLED: 'Fees cancelled successfully!',
    FEES_RECEIPT_DELETED: 'Fees receipts cancelled successfully!',
    FEES_RECEIPT_REVERT_DELETED: 'Fees receipts recovered successfully!',

    // attendance
    DATE_FILTER_TYPE_DATE: 'Date',
    DATE_FILTER_TYPE_PERIOD: 'Period',

    DATE_PERIOD_TODAY: 'Today',
    DATE_PERIOD_LAST_WEEK: 'LastWeek',
    DATE_PERIOD_LAST_15_DAYS: 'Last15Days',
    DATE_PERIOD_LAST_MONTH: 'LastMonth',

    // Email Template
    SUC_EMAIL_TEMPLATE_RESET: 'Email Template reset successfully!',
    SUC_EMAIL_TEMPLATE_UPDATE: 'Email Template updated successfully!',
    SUC_EMAIL_TEMPLATE_CREATE: 'Email Template created successfully!',

    // User Profile
    SUC_USER_PROFILE_DATA_FOR_GEO_TAG_SUCCESS: 'Geo Tag data get successfully!',
    SUC_USER_PROFILE_DATA_GET_SUCCESS: 'User profile data get successfully!',
    SUC_USER_PROFILE_DATA_UPDATE_SUCCESS: 'User profile data updated successfully!',
    SUC_USER_PROFILE_PIC_UPDATE_SUCCESS: 'User profile picture updated successfully!',
    REFERRAL_CODE_APPLIED_SUCCESS: 'Referral Code applied successfully!',
    ERR_REFERRAL_CODE_APPLIED: 'Referral Code already applied!',

    // Email Template Names
    EMAIL_TEMP_NOTIFICATION: 'notification-template',
    EMAIL_TEMP_SIGNUP_PASSWORD: 'signup-password',
    EMAIL_TEMP_RESET_PASSWORD: 'reset-password',
    EMAIL_TEMP_ADMISSION_DECLINE: 'admission-decline',
    EMAIL_TEMP_ADMISSION_GRANT: 'admission-grant',
    EMAIL_TEMP_EXAM_TEST_INVITATION: 'exam-test-invitation',
    EMAIL_TEMP_SEND_MAIL: 'send-mail',
    EMAIL_TEMP_MEETING_MAIL: 'meeting-mail',
    EMAIL_TEMP_RESET_PASSWORD_VERIFICATION: 'reset-password-verification',
    EMAIL_TEMP_TEST: 'HeaderAndFooterFinal',
    EMAIL_TEMP_DEMO_LECTURE_INVITATION: 'demo-lecture-invitation',
    EMAIL_TEMP_USER_AGREEMENT: 'user-agreement',

    // User or Login
    INVALID_OLD_PASSWORD: 'Please enter correct current password!',
    ERR_EMAIL_PASSWORD_NOT_VALID: 'Email or Password is invalid!',
    INVALID_LOGIN_DEVICE: 'Only students are to login into mobile applications!',
    SUCCESS_USER_MODULE_ROUTE_UPDATED: 'User Module Routes has been updated successfully!',
    ERR_LOGIN_STUDENT_NOT_FOUND_ACADEMIC_YEAR: 'Please contact your administrator to move user to next academic year!',
    DUPLICATE_EMAIL: 'User with this email already exists in the system. ',

    // Email Logs
    SUCCESS_GET_EMAIL_LOGS: 'Get All Email Logs Successfully',

    // Student
    ERR_DUPLICATE_ENROLMENT: 'Enrolment number is already exist!',
    ERR_DUPLICATE_ROLL_NO: 'Roll number is already exist!',

    // Result Generation
    RESULT_GENERATE_SUCCESS: 'Result Generated Successfully!',
    RESULT_NO_MARKS_FOUND: 'No marks found to generate result!',
    RESULT_GENERATE_IN_PROGRESS: 'It will take few minutes to generate result!',
    RESULT_DOWNLOAD_NO_FILE_FOUND: 'No file found!',
    RESULT_FILE_EXIST: 'Result exist, you can download it buy click on download button!',
    RESULT_CONFIG_CREATED: 'Result Configuration created!',
    RESULT_CONFIG_UPDATED: 'Result Configuration updated!',
    RESULT_CONFIG_DELETED: 'Result Configuration deleted!',

    // Inventory
    REMOVE_STORE_CATEGORY: 'There are stores associated with this category. Please first delete them and try again',
    REMOVE_STORE_TYPE: 'There are stores associated with this type. Please first delete them and try again',
    ITEM_ASSOCIATED_WITH_STORE: 'There are stores items associated with this store. Please first delete them and try again',
    ITEM_REQUEST_ASSOCIATED_WITH_STORE:
        'There are inventory items request associated with this store. Please first delete them and try again',
    PO_ASSOCIATED_WITH_STORE: 'There are purchase orders associated with this store. Please first delete them and try again',
    STORE_ITEM_ASSOCIATED_WITH_ITEM_CATEGORY:
        'There are stores items associated with this category. Please first delete them and try again',
    SUPPLIER_ASSOCIATED_WITH_SUPPLIER_TYPE: 'There are suppliers associated with this type. Please first delete them and try again',
    PO_ASSOCIATED_WITH_SUPPLIER_TYPE: 'There are PO associated with this type. Please first delete them and try again',
    PO_ASSOCIATED_WITH_SUPPLIER: 'There are PO associated with this supplier. Please first delete them and try again',
    PO_ASSOCIATED_WITH_REQUEST: 'There are PO associated with this request. Please first delete them and try again',

    //Store Categories
    STORE_CATEGORY_CREATED: 'Store Category created!',
    STORE_CATEGORY_UPDATED: 'Store Category updated!',
    STORE_CATEGORY_DELETED: 'Store Category deleted!',
    STORE_GET_CATEGORY_NAME: 'Store Category names get successfully!',

    //Inventory Item
    ITEM_CATEGORY_CREATED: 'Item Category created!',
    ITEM_CATEGORY_UPDATED: 'Item Category updated!',
    ITEM_CATEGORY_DELETED: 'Item Category deleted!',
    ITEM_GET_CATEGORY_NAME: 'Item Category names get successfully!',
    ITEM_GET_NAME: 'Item names get successfully!',

    //Store Types
    STORE_TYPE_CREATED: 'Store Type created!',
    STORE_TYPE_UPDATED: 'Store Type updated!',
    STORE_TYPE_DELETED: 'Store Type deleted!',
    STORE_GET_TYPE_NAME: 'Store Type names get successfully!',

    //Store
    STORE_CREATED: 'Store created!',
    STORE_UPDATED: 'Store updated!',
    STORE_DELETED: 'Store deleted!',
    STORE_GET_NAME: 'Store names get successfully!',

    //Store Types
    STORE_ITEM_CREATED: 'Store Item created!',
    STORE_ITEM_UPDATED: 'Store Item updated!',
    STORE_ITEM_DELETED: 'Store Item deleted!',

    //Supplier
    SUPPLIER_CREATED: 'Supplier created!',
    SUPPLIER_UPDATED: 'Supplier updated!',
    SUPPLIER_DELETED: 'Supplier deleted!',

    //Supplier Type
    SUPPLIER_TYPE_CREATED: 'Supplier Type created!',
    SUPPLIER_TYPE_UPDATED: 'Supplier Type updated!',
    SUPPLIER_TYPE_DELETED: 'Supplier Type deleted!',
    SUPPLIER_GET_TYPE_NAME: 'Supplier Type names get successfully!',

    // Inventory REQUEST
    INVENTORY_REQUEST_CREATED: 'Inventory Request created!',
    INVENTORY_REQUEST_UPDATED: 'Inventory Request updated!',
    INVENTORY_REQUEST_DELETED: 'Inventory Request deleted!',
    INVENTORY_REQUEST_GET_NAME: 'Inventory Request names get successfully!',
    ERR_NEED_PO_TO_ISSUE_REQUEST: `Purchase Order needed for %1 %2!`,

    // Inventory PO
    INVENTORY_PO_CREATED: 'Purchase Order created!',
    INVENTORY_PO_UPDATED: 'Purchase Order updated!',
    INVENTORY_PO_DELETED: 'Purchase Order deleted!',
    INVENTORY_PO_GET_NAME: 'Purchase Order names get successfully!',

    // Inventory GRN
    INVENTORY_GRN_CREATED: 'GRN created!',
    INVENTORY_GRN_UPDATED: 'GRN updated!',
    INVENTORY_GRN_DELETED: 'GRN deleted!',
    INVENTORY_GRN_GET_NAME: 'GRN names get successfully!',

    //Billing Invoice Type
    BILLING_INVOICE_CREATED: 'Billing Invoice created!',
    BILLING_INVOICE_UPDATED: 'Billing Invoice updated!',
    BILLING_INVOICE_DELETED: 'Billing Invoice deleted!',

    // Student Assignments
    STUDENT_ASSIGNMENT_CREATION_SUCCESS: 'Student Assignment successfully Created!',
    STUDENT_ASSIGNMENT_UPDATION_SUCCESS: 'Student Assignment successfully Updated!',
    // ERR_STUDENT_ASSIGNMENT_NOT_FOUND: 'Student Assignment successfully Updated!',

    //Assignment Category
    ASSIGNMENT_CATEGORY_CREATED: 'Assignment Category created!',
    ASSIGNMENT_CATEGORY_UPDATED: 'Assignment Category updated!',
    ASSIGNMENT_CATEGORY_DELETED: 'Assignment Category deleted!',
    GET_ASSIGNMENT_CATEGORY_NAMES: 'Assignment Category name get successfully!',

    //Assignment
    ASSIGNMENT_CREATED: 'Assignment created!',
    ASSIGNMENT_UPDATED: 'Assignment updated!',
    ASSIGNMENT_DELETED: 'Assignment deleted!',
    GET_ASSIGNMENT_NAMES: 'Assignment name get successfully!',

    // Recruitment
    ERR_EMAIL_ALREADY_EXISTS: 'Email already exists!',
    ERR_CONTACT_ALREADY_EXISTS: 'Contact Number already exists!',

    //Assignment Submission
    ASSIGNMENT_SUBMITTED: 'Assignment Submitted successfully!',
    GET_ASSIGNMENT_SUBMISSION: 'Get all assignment submission successfully!',
    GET_ASSIGNMENT_HISTORY: 'Assignment history get successfully!',
    GET_ASSIGNMENT_SUBMISSIONS: 'Assignment submissions get successfully!',
    ASSIGNMENT_REVIEWED_SUCCESSFULLY: 'Assignment reviewed successfully!',

    // Visitor Logs
    VISITOR_LOGS_CREATED: 'Visitor log created!',
    VISITOR_LOGS_UPDATED: 'Visitor log updated!',
    VISITOR_LOGS_DELETED: 'Visitor log deleted!',

    // User Document type
    USER_DOC_TYPE_CREATED: 'Document Type created!',
    USER_DOC_TYPE_UPDATED: 'Document Type updated!',
    USER_DOC_TYPE_DELETED: 'Document Type deleted!',
    USER_DOC_TYPE_NAME: 'Document Types get successfully!',

    // User Document
    USER_DOC_CREATED: 'Document created!',
    USER_DOC_UPDATED: 'Document updated!',
    USER_DOC_DELETED: 'Document deleted!',
    USER_DOC_NAME: 'Document Types get successfully!',
    USER_DOCUMENT_ASSOCIATED_WITH_TYPE: 'There are user documents associated with this type. Please first delete them and try again',

    // Study Material
    STUDY_MATERIAL_UPLOADED: 'Worksheet and Classwork uploaded!',
    STUDY_MATERIAL_UPDATED: 'Worksheet and Classwork updated!',
    STUDY_MATERIAL_DELETED: 'Worksheet and Classwork deleted!',

    //Store
    ROOM_CREATED: 'Room created!',
    ROOM_UPDATED: 'Room updated!',
    ROOM_DELETED: 'Room deleted!',
    ROOM_GET_NAME: 'Rooms get successfully!',

    //Syllabus
    SYLLABUS_ALREADY_ADDED: 'Syllabus already added',

    // Notes
    NOTE_CREATION_SUCCESS: 'Note Created Successfully',
    NOTE_UPDATED_SUCCESS: 'Note Updated Successfully',
    NOTE_DELETE: 'Note Deleted Successfully',
    SUCCESS_NOTES_GET_BY_USER: 'Notes By User Get Successfully',
    SUCCESS_NOTE_GET_BY_ID: 'Note By Id Get Successfully',
    SUCCESS_NOTES_STATUS_GET_BY_USER: 'Notes Status By User Get Successfully',

    // Notice Board
    NOTICE_BOARD_CREATION_SUCCESS: 'Circular Created Successfully',
    NOTICE_BOARD_UPDATED_SUCCESS: 'Circular Updated Successfully',
    NOTICE_BOARD_DELETE: 'Circular Delete Successfully',
    SUCCESS_GET_NOTICE_BOARD: 'Circular Get Successfully',
    SUCCESS_GET_NOTICE_BOARD_BY_ID: 'Circular By Id Get Successfully',
    NOTICE_SETTING_UPDATED: 'Circular Setting updated successfully!',
    NOTICE_BOARD_READING: 'Circular Reading successfully!',

    // Book
    BOOK_CREATED: 'Book created successfully!',
    BOOK_UPDATED: 'Book updated successfully!',
    BOOK_DELETED: 'Book deleted successfully!',
    BOOK_BULK_DELETED: 'Books deleted successfully!',
    ERR_BOOK_ASSOCIATE_USER: 'Book associated with User - "USER_NAME"',

    // Book Issue
    BOOK_ISSUE_CREATED: 'Book Issue created successfully!',
    BOOK_ISSUE_UPDATED: 'Book Issue updated successfully!',
    BOOK_ISSUE_DELETED: 'Book Issue deleted successfully!',
    BOOK_ISSUE_TO_SAME_USER: 'This book is already issued to the user.',
    NO_BOOK_COPIES_AVAILABLE: 'All "TOTALCOPIES" copies of "BOOKNAME" are already assigned.',

    // Book Publication
    BOOK_PUBLICATION_CREATED: 'Book Publication created successfully!',
    BOOK_PUBLICATION_UPDATED: 'Book Publication updated successfully!',
    BOOK_PUBLICATION_DELETED: 'Book Publication deleted successfully!',
    BOOK_PUBLICATION_BULK_DELETED: 'Book Publications deleted successfully!',
    ERR_BOOK_PUBLICATION_ASSOCIATE_BOOK: '"PUBLICATION_NAME" Publication associated with Book - "BOOK_NAME"',

    // Book Author
    BOOK_AUTHOR_CREATED: 'Book Author created successfully!',
    BOOK_AUTHOR_UPDATED: 'Book Author updated successfully!',
    BOOK_AUTHOR_DELETED: 'Book Author deleted successfully!',
    BOOK_AUTHOR_BULK_DELETED: 'Book Authors deleted successfully!',
    ERR_BOOK_AUTHOR_ASSOCIATE_BOOK: '"AUTHOR_NAME" Author associated with Book - "BOOK_NAME"',

    // Book Category
    BOOK_CATEGORY_CREATED: 'Book Category created successfully!',
    BOOK_CATEGORY_UPDATED: 'Book Category updated successfully!',
    BOOK_CATEGORY_DELETED: 'Book Category deleted successfully!',
    BOOK_CATEGORY_BULK_DELETED: 'Book Categories deleted successfully!',
    ERR_BOOK_CATEGORY_ASSOCIATE_BOOK: '"CATEGORY_NAME" Author associated with Book - "BOOK_NAME"',

    // Book Transaction
    BOOK_TRANSACTION_CREATED: 'Book Transaction created successfully!',
    BOOK_TRANSACTION_UPDATED: 'Book Transaction updated successfully!',
    BOOK_TRANSACTION_DELETED: 'Book Transaction deleted successfully!',
    BOOK_TRANSACTION_BULK_DELETED: 'Book Transactions deleted successfully!',
    ERR_BOOK_ISSUED_ALREADY: 'This Book is already issued by User - "USER_NAME"',

    // Book Review
    BOOK_REVIEW_CREATED: 'Book Review created successfully!',
    BOOK_REVIEW_UPDATED: 'Book Review updated successfully!',
    BOOK_REVIEW_DELETED: 'Book Review deleted successfully!',
    BOOK_REVIEW_BULK_DELETED: 'Book Reviews deleted successfully!',

    // Payroll
    SUCCESS_CREATE_ADDITION_DEDUCTION_SET: 'Addition Deduction Set Successfully Created',
    SUCCESS_UPDATE_ADDITION_DEDUCTION_SET: 'Addition Deduction Set Successfully Updated',
    SUCCESS_DELETE_ADDITION_DEDUCTION_SET: 'Addition Deduction Set Delete',
    SUCCESS_GET_ADDITION_DEDUCTION_SET: 'Addition Deduction Set Get Successfully',
    SUCCESS_CREATE_ADDITION_DEDUCTION: 'Addition Deduction Successfully Created',
    SUCCESS_UPDATE_ADDITION_DEDUCTION: 'Addition Deduction Successfully Updated',
    SUCCESS_GET_ADDITION_DEDUCTION_BY_SET_ID: 'Addition Deduction By Set Id Get Successfully',
    SUCCESS_DELETE_ADDITION_DEDUCTION: 'Addition Deduction Delete',
    SUCCESS_GET_PAYSLIP: 'Payslip Get Successfully',
    SUCCESS_GENERATE_PAYSLIP: 'Payslip Generated Successfully!',

    // Daily Expense
    SUCCESS_CREATE_DAILY_EXPENSE: 'Daily Expense Successfully Created',
    SUCCESS_UPDATE_DAILY_EXPENSE: 'Daily Expense Successfully Updated',
    SUCCESS_DELETE_DAILY_EXPENSE: 'Daily Expense Delete',
    SUCCESS_DAILY_EXPENSE_BY_ID: 'Daily Expense By Id Get Successfully',

    // Daily Income
    SUCCESS_CREATE_DAILY_INCOME: 'Daily Income Successfully Created',
    SUCCESS_UPDATE_DAILY_INCOME: 'Daily Income Successfully Updated',
    SUCCESS_DELETE_DAILY_INCOME: 'Daily Income Delete',
    SUCCESS_DAILY_INCOME_BY_ID: 'Daily Income By Id Get Successfully',

    // Feedback
    FEEDBACK_ADDED: "You can't update Feedback because someone has already given an Feedback",
    FEEDBACK_ALREADY_GIVEN: "You can't give feedback because you have already given a feedback",
    FEEDBACK_DATE_OVER: "You can't give feedback after the last date",
    SUCCESS_FEEDBACK_GIVEN: 'Feedback has been given successfully',
    SUCCESS_CREATE_FEEDBACK: 'Feedback Successfully Created',
    SUCCESS_UPDATE_FEEDBACK: 'Feedback Successfully Updated',
    SUCCESS_DELETE_FEEDBACK: 'Feedback Successfully Deleted.',
    SUCCESS_FEEDBACK_BY_ID: 'Feedback By Id Get Successfully',

    // Opinion Poll
    OPINION_ADDED: "You can't update opinion because someone has already given an opinion",
    OPINION_ALREADY_GIVEN: "You can't give an opinion because you have already given an opinion",
    SUCCESS_OPINION_GIVEN: 'opinion has been given successfully',
    SUCCESS_CREATE_OPINION_POLL: 'Opinion Poll Successfully Created',
    SUCCESS_UPDATE_OPINION_POLL: 'Opinion Poll Successfully Updated',
    SUCCESS_DELETE_OPINION_POLL: 'Opinion Poll Delete',
    SUCCESS_OPINION_POLL_BY_ID: 'Opinion Poll By Id Get Successfully',

    // Event
    SUCCESS_CREATE_CO_CURRICULAR_EVENT: 'Co-Curricular Event Successfully Created',
    SUCCESS_UPDATE_CO_CURRICULAR_EVENT: 'Co-Curricular Event Successfully Updated',
    SUCCESS_DELETE_CO_CURRICULAR_EVENT: 'Co-Curricular Event Delete',
    SUCCESS_CO_CURRICULAR_EVENT_BY_ID: 'Co-Curricular Event By Id Get Successfully',
    SUC_CERTIFICATE_GENERATE: 'Certificate(s) generated successfully!',
    CERITIFICATE_GENERATE_IN_PROGRESS: 'It will take few minutes to generate certificate!',
    CERTIFICATE_DOWNLOAD_NO_FILE_FOUND: 'No file found!',
    NOTIFICATION_EVENT_APPROVED: 'Event Approved',
    NOTIFICATION_EVENT_CREATED: 'Event Created',
    NOTIFICATION_SEMINAR_CREATED: 'Seminar Created',
    NOTIFICATION_SEMINAR_APPROVED: 'Seminar Approved',

    // Icard
    SUC_ICARD_GENERATE: 'Icard(s) generated successfully!',
    ICARD_GENERATE_IN_PROGRESS: 'Icard generation is in progress, Please try again later!',
    ICARD_DOWNLOAD_NO_FILE_FOUND: 'File not found!',

    // Report Card
    SUC_REPORT_CARD_GENERATE: 'Report card(s) generated successfully!',
    REPORT_CARD_GENERATE_IN_PROGRESS: 'Report card generation is in progress, Please try again later!',
    REPORT_CARD_DOWNLOAD_NO_FILE_FOUND: 'File not found!',

    //calendar
    CALENDAR_CREATION_SUCCESS: 'Calendar Created Successfully',
    CALENDAR_UPDATION_SUCCESS: 'Calendar Updated Successfully',
    CALENDAR_DELETE: 'Calendar Delete Successfully',
    SUCCESS_CALENDAR_GET_BY_USER: 'Calendar By User Get Successfully',
    SUCCESS_CALENDAR_GET_BY_ID: 'Calendar By Id Get Successfully',
    SUCCESS_CALENDAR_CATEGORY_GET_BY_USER: 'Calendar Category By User Get Successfully',
    SUCCESS_CALENDAR_GET_BY_CATEGORY: 'Calendar By Category Get Successfully',

    // Hostel
    HOSTEL_CREATION_SUCCESS: 'Hostel Successfully Created',
    HOSTEL_UPDATION_SUCCESS: 'Hostel Successfully Updated',
    HOSTEL_DELETE: 'Hostel Delete',
    HOSTELROOM_ALLOCATION_SUCCESS: 'Hostel Successfully Allocated',
    HOSTELROOM_ALLOCATION_DELETE_SUCCESS: 'Hostel room allocation removed successfully',
    SUCCESS_HOSTEL_ROOM_BULK_IMPORT: 'Hostel Room bulk imported successfully!',
    ERR_HOSTEL_ROOM_DUPLICATION: 'Room number "%RoomNo" already exist',
    ERR_HOSTEL_ROOM_CAPACITY_CONFLICT: 'Number of rooms can not greater than Hostel capacity ',
    ERR_STUDENT_ALLOCATED: 'One room is already allocated to this student',
    ERR_ROOM_CAPACITY_CONFLICT: ' is already fully allocated.',
    // Notifications
    SUCCESS_GET_NOTIFICATION: 'Get All Notifications successfully',
    SUCCESS_UPDATE_NOTIFICATION_STATUS: 'Notification Status Updated successfully',
    SUCCESS_CREATE_NOTIFICATION: 'Notification Create successfully',

    // User
    PASSWORD_CHANGE_SUCCESS: 'Password Changed Successfully',
    ERR_USER_LIMIT_EXCEED: 'User limit Exceed, Please upgrade your plan!',
    ERR_USER_CREATION: 'Something went wrong in user creation!',
    ERR_USER_DELETION: 'Something went wrong in user deletion!',
    ERR_USERNAME_ALREADY_TAKEN: 'Username has already been taken!',
    ERR_INVALID_USERNAME: 'Username is invalid!',
    ERR_EMAIL_NOT_ADDED_CONTACT_ADMIN: 'Email is not added for this user. Please contact your admin.',
    ERR_INVALID_VERIFICATION_CODE: 'Verification Code is invalid!',

    // Institute
    INSTITUTE_CREATED: 'Institute created successfully!',
    INSTITUTE_UPDATED: 'Institute updated successfully!',
    INSTITUTE_DELETED: 'Institute deleted successfully!',
    ERR_INSTITUTE_NOT_FOUND: 'Institute not found!',
    ERR_INSTITUTE_ASSOCIATE_BRANCH: 'Institute associated with Branch - "BRANCH_NAME"',

    // Branch
    BRANCH_CREATED: 'Branch created successfully!',
    BRANCH_UPDATED: 'Branch updated successfully!',
    BRANCH_DELETED: 'Branch deleted successfully!',
    ERR_DELETE_BRANCH: 'At least one branch should be under Institute!',

    //Classroom
    ERR_CLASS_ROOM_EXIST: "Classroom 'NAME' already exists.",

    // Principal
    PRINCIPAL_CREATED: 'Principal created successfully!',
    PRINCIPAL_UPDATED: 'Principal updated successfully!',
    PRINCIPAL_DELETED: 'Principal deleted successfully!',
    PRINCIPAL_NOT_FOUND: 'Principal not found!',

    // Admin
    ADMIN_CREATED: 'Admin created successfully!',
    ADMIN_UPDATED: 'Admin updated successfully!',
    ADMIN_DELETED: 'Admin deleted successfully!',
    ADMIN_BULK_IMPORTED: 'Admin bulk imported successfully!',
    ADMIN_BULK_DELETED: 'Admin bulk deleted successfully!',
    ADMIN_NOT_FOUND: 'Admin not found!',

    // Attendance
    ATTENDANCE_CONFIG_UPDATED: 'Attendance Config updated successfully!',
    ATTENDANCE_UPDATED: 'Attendance updated successfully!',
    ATTENDANCE_DELETED: 'Attendance deleted successfully!',
    ATTENDANCE_INSERTED: 'Attendance inserted successfully!',
    ATTENDANCE_BULK_DELETED: 'Attendance bulk deleted successfully!',
    ERR_ATTENDANCE_STATUS_ASSOCIATE_USER: 'Status "NAME" associate with User Attendance!',
    ATTENDANCE_STATUS_CREATED: 'Attendance Status created successfully!',
    ATTENDANCE_STATUS_UPDATED: 'Attendance Status updated successfully!',
    ATTENDANCE_STATUS_DELETED: 'Attendance Status deleted successfully!',

    // Syllabus
    SYLLABUS_CREATED: 'Syllabus created successfully!',
    SYLLABUS_UPDATED: 'Syllabus updated successfully!',
    SYLLABUS_DELETED: 'Syllabus deleted successfully!',
    SYLLABUS_UPLOAD_CREATED: 'Syllabus Upload created successfully!',
    SYLLABUS_UPLOAD_UPDATED: 'Syllabus Upload updated successfully!',
    SYLLABUS_UPLOAD_DELETED: 'Syllabus Upload deleted successfully!',
    SYLLABUS_BULK_IMPORTED: 'Syllabus bulk imported successfully!',
    SYLLABUS_BULK_DELETED: 'Syllabus bulk deleted successfully!',
    SYLLABUS_STATUS_UPDATED: 'Status updated successfully!',

    // Faculty
    FACULTY_CREATED: 'Faculty created successfully!',
    FACULTY_UPDATED: 'Faculty updated successfully!',
    FACULTY_DELETED: 'Faculty deleted successfully!',
    FACULTY_BULK_IMPORTED: 'Faculty bulk imported successfully!',
    FACULTY_BULK_DELETED: 'Faculty bulk deleted successfully!',
    ERR_CLASS_SECTION_ALREADY_HAS_CLASS_TEACHER: 'Selected Class and Section has already a class-teacher "FACULTY_NAME"!',
    FACULTY_NOT_FOUND: 'Faculty not found!',

    // Student
    STUDENT_CREATED: 'Student created successfully!',
    STUDENT_UPDATED: 'Student updated successfully!',
    STUDENT_ATTENDANCE_UPDATED: 'Student Attendance updated!',
    STUDENT_DELETED: 'Student deleted successfully!',
    STUDENT_NOT_FOUND: 'Student not found!',
    STUDENT_BULK_IMPORTED: 'Student bulk imported successfully!',
    STUDENT_BULK_DELETED: 'Student bulk deleted successfully!',
    STUDENT_BULK_UPDATED: 'Student bulk updated successfully!',
    STUDENT_MOVED_NEXT_CLASS: 'Student moved successfully!',
    ERR_STUDENT_MOVE_TO_NEXT_ACADEMIC_YEAR: 'Student "NAME" already moved to the selected year!',
    ERR_ISACTIVITY_TRUE_AND_ISRTE_FALSE : 'IsActivity Cannot True Without IsRte True',
    ERR_ISACTIVITY_YES_AND_ISRTE_NO : 'IsActivity Cannot Yes Without IsRte Yes',

    // Driver
    DRIVER_CREATED: 'Driver created successfully!',
    DRIVER_UPDATED: 'Driver updated successfully!',
    DRIVER_DELETED: 'Driver deleted successfully!',
    DRIVER_BULK_IMPORTED: 'Driver bulk imported successfully!',
    DRIVER_BULK_DELETED: 'Driver bulk deleted successfully!',

    // Agent
    AGENT_CREATED: 'Agent created successfully!',
    AGENT_UPDATED: 'Agent updated successfully!',
    AGENT_DELETED: 'Agent deleted successfully!',
    AGENT_BULK_DELETED: 'Agent bulk deleted successfully!',

    // Report
    FILE_GENERATION_IN_PROGRESS: 'File generation in progress!',

    // Client Query
    CLIENT_QUERY_CREATED: 'Query created successfully!',
    CLIENT_QUERY_UPDATED: 'Query updated successfully!',
    CLIENT_QUERY_DELETED: 'Query deleted successfully!',

    // Complaint
    COMPLAINT_CREATED: 'Complaint created successfully!',
    COMPLAINT_UPDATED: 'Complaint updated successfully!',
    COMPLAINT_DELETED: 'Complaint deleted successfully!',
    COMMENTS_DELETED: 'Comment deleted successfully!',

    // Complaint Comment
    COMPLAINT_COMMENT_CREATED: 'Complaint Comment created successfully!',
    COMPLAINT_COMMENT_UPDATED: 'Complaint Comment updated successfully!',
    COMPLAINT_COMMENT_DELETED: 'Complaint Comment deleted successfully!',

    // Task
    TASK_CREATED: 'Task created successfully!',
    TASK_UPDATED: 'Task updated successfully!',
    TASK_DELETED: 'Task deleted successfully!',

    // Leave
    LEAVE_CREATED: 'Leave created successfully!',
    LEAVE_UPDATED: 'Leave updated successfully!',
    LEAVE_DELETED: 'Leave deleted successfully!',

    // PTM
    PTM_CREATED: 'PTM created successfully!',
    PTM_UPDATED: 'PTM updated successfully!',
    PTM_DELETED: 'PTM deleted successfully!',

    // Activity
    ACTIVITY_CREATED: 'Activity created successfully!',
    ACTIVITY_UPDATED: 'Activity updated successfully!',
    ACTIVITY_DELETED: 'Activity deleted successfully!',

    // App Banner

    // Banner
    BANNER_CREATED: 'Banner created successfully!',
    BANNER_UPDATED: 'Banner updated successfully!',
    BANNER_DELETED: 'Banner deleted successfully!',

    // Localization

    // language
    LANGUAGE_CREATED: 'Language created successfully!',
    LANGUAGE_UPDATED: 'Language updated successfully!',
    LANGUAGE_DELETED: 'Language deleted successfully!',

    // House
    HOUSE_CREATED: 'House created successfully!',
    HOUSE_UPDATED: 'House updated successfully!',
    HOUSE_DELETED: 'House deleted successfully!',
    HOUSES_SUCCESSFULLY_IMPORTED: 'houses successfully imported.',
    DUPLICATE_HOUSE_FOUND: 'Duplicate House Names found in the import data.',
    CANNOT_UPDATE_DELETED_HOUSE: 'Cannot update a deleted house.',
    HOUSE_ALREADY_EXIST: 'House with this name already exists.',
    HOUSE_NOT_FOUND: 'House not found or has been deleted.',

    // GatePass
    GATEPASS_CREATED: 'GatePass created successfully',
    CANNOT_UPDATE_DELETED_GATEPASS: 'Cannot update a deleted GatePass.',
    GATEPASS_UPDATED: 'GatePass updated successfully!',
    GATEPASS_DELETED: 'GatePass deleted successfully!',
    GATEPASS_ALREADY_EXIST: 'GatePass with this name already exists.',
    GATEPASS_DATE_REQUIRED: 'GatePassDate is required.',
    GATEPASS_ID_REQUIRED: 'GatePass ID is required.',
    GATEPASS_ID_INVALID: 'GatePass ID is Invalid!',
    GATEPASS_ID_NOT_FOUND: 'GatePass ID Not Found',
    GATEPASS_CODE_EXPIRED: 'GatePass code has expired.',
    GATEPASS_CODE_VALID: 'GatePass code is valid.',
    GATEPASS_CODE_GENERATED: 'GatePass code generated.',

    // label
    LABEL_CREATED: 'Label created successfully!',
    LABEL_UPDATED: 'Label updated successfully!',
    LABEL_DELETED: 'Label deleted successfully!',
    LABEL_BULK_IMPORTED: 'Label bulk imported successfully!',
    LABEL_BULK_DELETED: 'Labels deleted successfully!',
    ERR_LABEL_EXIST: 'Label already exists!',
    ERR_LABEL_DESCRIPTION_EXIST: 'Label Description already exists!',

    // translation
    TRANSLATION_BULK_IMPORTED: 'Translation bulk imported successfully!',
    TRANSLATION_DUPLICATE: 'Translation already exists!',
    TRANSLATION_BULK_DELETED: 'Labels deleted successfully!',
    ERR_VALUE_EXIST: 'Value already exists for label {{LABEL}}!',
    ERR_INVALID_LABEL: 'Label name "NAME" is invalid!',
    ERR_INVALID_LANGUAGE: 'Language name "NAME" is invalid!',

    // Emergency Number
    EMERGENCY_NUMBER_CREATED: 'Emergency Number created successfully!',
    EMERGENCY_NUMBER_DELETED: 'Emergency Number deleted successfully!',
    EMERGENCY_NUMBER_UPDATED: 'Emergency Number updated successfully!',

    // Idea Category
    IDEA_CATEGORY_CREATED: 'Message successfully Added!',
    IDEA_CATEGORY_DELETED: 'Idea Category deleted successfully!',
    IDEA_CATEGORY_UPDATED: 'Idea Category updated successfully!',

    // New Event
    NEW_EVENT_CREATED: 'Event created successfully!',
    NEW_EVENT_DELETED: 'Event deleted successfully!',
    NEW_EVENT_UPDATED: 'Event updated successfully!',

    // Balance Sheet
    BALANCE_SHEET_CREATED: 'Balance Sheet created successfully!',
    BALANCE_SHEET_DELETED: 'Balance Sheet deleted successfully!',
    BALANCE_SHEET_UPDATED: 'Balance Sheet updated successfully!',

    // Balance Sheet
    BALANCE_SHEET_TRANSACTION_CREATED: 'Balance Sheet Transaction created successfully!',
    BALANCE_SHEET_TRANSACTION_DELETED: 'Balance Sheet Transaction deleted successfully!',
    BALANCE_SHEET_TRANSACTION_UPDATED: 'Balance Sheet Transaction updated successfully!',

    // Income Expense Category
    INCOME_EXPENSE_CATEGORY_CREATED: 'Income Expense Category created successfully!',
    INCOME_EXPENSE_CATEGORY_DELETED: 'Income Expense Category deleted successfully!',
    INCOME_EXPENSE_CATEGORY_UPDATED: 'Income Expense Category updated successfully!',

    // Complaint Category
    COMPLAINT_CATEGORY_CREATED: 'Complaint Category created successfully!',
    COMPLAINT_CATEGORY_DELETED: 'Complaint Category deleted successfully!',
    COMPLAINT_CATEGORY_UPDATED: 'Complaint Category updated successfully!',

    // Academic Branch
    ACADEMIC_BRANCH_CREATED: 'Academic Branch created successfully!',
    ACADEMIC_BRANCH_DELETED: 'Academic Branch deleted successfully!',
    ACADEMIC_BRANCH_UPDATED: 'Academic Branch updated successfully!',

    // Feedback Question
    FEEDBACK_QUESTION_CREATED: 'Feedback Question created successfully!',
    FEEDBACK_QUESTION_DELETED: 'Feedback Question deleted successfully!',
    FEEDBACK_QUESTION_UPDATED: 'Feedback Question updated successfully!',

    // School Authorities
    SCHOOL_AUTHORITIES_CREATED: 'School Authorities created successfully!',
    SCHOOL_AUTHORITIES_DELETED: 'School Authorities deleted successfully!',
    SCHOOL_AUTHORITIES_UPDATED: 'School Authorities updated successfully!',

    // Support Ticket
    SUPPORT_TICKET_CREATED: 'Support Ticket created successfully!',
    SUPPORT_TICKET_DELETED: 'Support Ticket deleted successfully!',
    SUPPORT_TICKET_UPDATED: 'Support Ticket updated successfully!',
    SUPPORT_TICKET_NOT_FOUND: 'Support Ticket not found!',

    // Gallery Category
    GALLERY_CATEGORY_CREATED: 'Gallery Category created successfully!',
    GALLERY_CATEGORY_DELETED: 'Gallery Category deleted successfully!',
    GALLERY_CATEGORY_UPDATED: 'Gallery Category updated successfully!',

    // Gallery
    GALLERY_CREATED: 'Gallery created successfully!',
    GALLERY_DELETED: 'Gallery deleted successfully!',
    GALLERY_UPDATED: 'Gallery updated successfully!',

    // User Professional Details
    USER_PROFESSIONAL_DETAILS_CREATED: 'User Professional Details created successfully!',
    USER_PROFESSIONAL_DETAILS_DELETED: 'User Professional Details deleted successfully!',
    USER_PROFESSIONAL_DETAILS_UPDATED: 'User Professional Details updated successfully!',

    // Business Type
    BUSINESS_TYPE_CREATED: 'Business Type created successfully!',
    BUSINESS_TYPE_DELETED: 'Business Type deleted successfully!',
    BUSINESS_TYPE_UPDATED: 'Business Type updated successfully!',

    // Student Achievement
    STUDENT_ACHIEVEMENT_CREATED: 'Student Achievement created successfully!',
    STUDENT_ACHIEVEMENT_DELETED: 'Student Achievement deleted successfully!',
    STUDENT_ACHIEVEMENT_UPDATED: 'Student Achievement updated successfully!',

    // Student Education
    STUDENT_EDUCATION_CREATED: 'Student Education created successfully!',
    STUDENT_EDUCATION_DELETED: 'Student Education deleted successfully!',
    STUDENT_EDUCATION_UPDATED: 'Student Education updated successfully!',

    // Student Student Past Experience
    STUDENT_PAST_EXPERIENCE_CREATED: 'Student Past Experience created successfully!',
    STUDENT_PAST_EXPERIENCE_DELETED: 'Student Past Experience deleted successfully!',
    STUDENT_PAST_EXPERIENCE_UPDATED: 'Student Past Experience updated successfully!',

    // Share V Card
    SHARE_V_CARD_CREATED: 'Share V Card created successfully!',
    SHARE_V_CARD_DELETED: 'Share V Card deleted successfully!',
    SHARE_V_CARD_UPDATED: 'Share V Card updated successfully!',

    // BankAccount Type
    BANK_ACCOUNT_TYPE_CREATED: 'Bank Account Type created successfully!',
    BANK_ACCOUNT_TYPE_DELETED: 'Bank Account Type deleted successfully!',
    BANK_ACCOUNT_TYPE_UPDATED: 'Bank Account Type updated successfully!',

    // BankAccount Type
    BANK_ACCOUNT_CREATED: 'Bank Account created successfully!',
    BANK_ACCOUNT_DELETED: 'Bank Account deleted successfully!',
    BANK_ACCOUNT_UPDATED: 'Bank Account updated successfully!',

    // Other Address
    OTHER_ADDRESS_CREATED: 'Address created successfully!',
    OTHER_ADDRESS_DELETED: 'Address deleted successfully!',
    OTHER_ADDRESS_UPDATED: 'Address updated successfully!',

    // Ideas
    IDEAS_CREATED: 'Ideas created successfully!',
    IDEAS_DELETED: 'Ideas deleted successfully!',
    IDEAS_UPDATED: 'Ideas updated successfully!',
    IDEAS_STATUS: 'Ideas Status updated successfully!',

    // Discussion forum
    DISCUSSION_FORUM_CREATED: 'Discussion forum created successfully!',
    DISCUSSION_FORUM_DELETED: 'Discussion forum deleted successfully!',
    DISCUSSION_FORUM_UPDATED: 'Discussion forum updated successfully!',
    DISCUSSION_FORUM_NOT_FOUND: 'Discussion forum not found!',

    // User Social Media
    USER_SOCIAL_MEDIA_CREATED: 'User Social Media created successfully!',
    USER_SOCIAL_MEDIA_DELETED: 'User Social Media deleted successfully!',
    USER_SOCIAL_MEDIA_UPDATED: 'User Social Media updated successfully!',

    USER_SETTING_UPDATED: 'User Setting updated successfully!',
    USER_RESTORED: 'User Restored successfully!',

    // Buy and Sell
    BUY_ABD_SELL_CREATED: 'Buy and Sell created successfully!',
    BUY_ABD_SELL_DELETED: 'Buy and Sell deleted successfully!',
    BUY_ABD_SELL_UPDATED: 'Buy and Sell updated successfully!',

    // Customer
    CUSTOMER_CREATED: 'Customer created successfully!',
    CUSTOMER_DELETED: 'Customer deleted successfully!',
    CUSTOMER_UPDATED: 'Customer updated successfully!',

    // Payment
    PAYMENT_CREATED: 'Payment created successfully!',
    PAYMENT_DELETED: 'Payment deleted successfully!',
    PAYMENT_UPDATED: 'Payment updated successfully!',

    // DueDate
    DUE_DATE_CREATED: 'DueDate created successfully!',
    DUE_DATE_DELETED: 'DueDate deleted successfully!',
    DUE_DATE_UPDATED: 'DueDate updated successfully!',

    // Reactions
    REACTIONS_CREATED: 'Reactions created successfully!',
    REACTIONS_DELETED: 'Reactions deleted successfully!',
    REACTIONS_UPDATED: 'Reactions updated successfully!',
    REACTIONS_NOT_FOUND: 'Comment not found.!',

    // comments
    COMMENT_DELETED: 'Comment deleted successfully!',

    // Reactions
    LIKE_CREATED: 'Like added successfully!',
    LIKE_UPDATED: 'Reactions updated successfully!',

    // Reactions
    COMMENT_CREATED: 'Comment added successfully!',

    // Lost And Found
    LOST_AND_FOUND_CREATED: 'Lost and Found created successfully!',
    LOST_AND_FOUND_DELETED: 'Lost and Found deleted successfully!',
    LOST_AND_FOUND_UPDATED: 'Lost and Found updated successfully!',

    // Document Category
    DOCUMENT_CATEGORY_CREATED: 'Document Category created successfully!',
    DOCUMENT_CATEGORY_DELETED: 'Document Category deleted successfully!',
    DOCUMENT_CATEGORY_UPDATED: 'Document Category updated successfully!',

    // Document Category
    BUYANDSELL_CATEGORY_CREATED: 'Category created successfully!',
    BUYANDSELL_CATEGORY_DELETED: 'Category deleted successfully!',
    BUYANDSELL_CATEGORY_UPDATED: 'Category updated successfully!',

    // Document Category
    BUYANDSELL_SUB_CATEGORY_CREATED: 'Sub Category created successfully!',
    BUYANDSELL_SUB_CATEGORY_DELETED: 'Sub Category deleted successfully!',
    BUYANDSELL_SUB_CATEGORY_UPDATED: 'Sub Category updated successfully!',

    // translation
    TRANSLATION_CREATED: 'Translation created successfully!',
    TRANSLATION_UPDATED: 'Translation updated successfully!',
    TRANSLATION_DELETED: 'Translation deleted successfully!',

    // TemplateCategory
    TEMPLATECATEGORY_CREATED: 'Template Category created successfully!',
    TEMPLATECATEGORY_UPDATED: 'Template Category updated successfully!',
    TEMPLATECATEGORY_DELETED: 'Template Category deleted successfully!',
    ERR_IMAGETEMPLATE_COUNT_ASSOCIATE_TEMPLATECATEGORY: '"COUNT" Image Templates are associate with this category!',
    TEMPLATECATEGORY_TITLE_ALREADY_EXISTS: 'Template Category Name Already Exist',

    // ImageTemplate
    IMAGETEMPLATE_CREATED: 'Image Template created successfully!',
    IMAGETEMPLATE_UPDATED: 'Image Template updated successfully!',
    IMAGETEMPLATE_DELETED: 'Image Template deleted successfully!',

    // health details
    HEALTH_DETAILS_UPDATED: 'Health Details updated successfully!',
    HEALTH_DETAILS_DELETED: 'Health Details deleted successfully!',
    HEALTH_DETAILS_CREATED: 'Health Details created successfully!',

    // Guardian details
    GUARDIAN_DETAILS_UPDATED: 'Guardian Details updated successfully!',
    GUARDIAN_DETAILS_DELETED: 'Guardian Details deleted successfully!',
    GUARDIAN_DETAILS_CREATED: 'Guardian Details created successfully!',

    // Sibling details
    SIBLING_DETAILS_UPDATED: 'Sibling Details updated successfully!',
    SIBLING_DETAILS_DELETED: 'Sibling Details deleted successfully!',
    SIBLING_DETAILS_CREATED: 'Sibling Details created successfully!',

    // Reservation Setting

    RESERVATION_FORM_SETTING_UPDATED: 'Reservation form Setting updated successfully!',
    STUDENT_RESERVATION_FORM_CREATED: 'Student Reservation Form uploaded successfully!',
    STUDENT_RESERVATION_FORM_UPDATED: 'Student Reservation Form updated successfully!',
    STUDENT_RESERVATION_FORM_DELETED: 'Student Reservation Form deleted successfully!',
    STUDENT_RESERVATION_FORM_BULK_DELETED: 'Student Reservation Form bulk deleted successfully!',

    // Timetable
    TIMETABLE_UPLOAD_UPDATED: 'Timetable Upload updated successfully!',
    TIMETABLE_UPLOAD_DELETED: 'Timetable Upload deleted successfully!',
    TIMETABLE_UPLOAD_CREATED: 'Timetable Upload created successfully!',

    // Post
    POST_CREATED: 'Post created successfully!',
    POST_UPDATED: 'Post updated successfully!',
    POST_DELETED: 'Post deleted successfully!',
    POST_NOT_FOUND: 'Post not found!',
    POST_LIKED: 'Post liked',
    POST_UNLIKED: 'Post unliked',
    POST_SAVED: 'Post saved',
    POST_UNSAVED: 'Post unsaved',
    POSTCOMMENT_CREATED: 'Post comment created successfully!',
    POSTCOMMENT_DELETED: 'Post comment deleted successfully!',

    // Agent Category
    AGENT_CATEGORY_CREATED: 'Agent Category created successfully!',
    AGENT_CATEGORY_UPDATED: 'Agent Category updated successfully!',
    AGENT_CATEGORY_DELETED: 'Agent Category deleted successfully!',

    // Qualification
    ERR_QUALIFICATION_ASSOCIATE: 'Qualification associate with User(s)!',
    QUALIFICATION_CREATED: 'Qualification created successfully!',
    QUALIFICATION_DELETED: 'Qualification deleted successfully!',
    QUALIFICATION_UPDATED: 'Qualification updated successfully!',
    ERR_QUALIFICATION_NOT_FOUND: 'Qualification "NAME" does not exist!',

    // Permission Set
    ERR_PERMISSION_SET_NOT_FOUND: 'Permission Set "NAME" does not exist for "USER_ROLE"!',
    ERR_PERMISSION_SET_NAME_CONFLICT: 'Permission Set with same title already created!',
    ERR_PERMISSION_SET_ASSIGNED: 'Permission Set is in assigned to user',
    PERMISSION_SET_CREATE_SUCCESS: 'Permission Set created successfully',
    PERMISSION_SET_UPDATE_SUCCESS: 'Permission Set updated successfully',
    PERMISSION_SET_DELETED: 'Permission Set deleted successfully!',

    // Section
    SECTION_DEFAULT_NAME: 'DEFAULT',
    ERR_SECTION_ASSOCIATE: 'Section associate with User(s)!',
    SECTION_CREATED: 'Section created successfully!',
    SECTION_DELETED: 'Section deleted successfully!',
    SECTION_UPDATED: 'Section updated successfully!',
    ERR_INVALID_SECTION: 'Section name "NAME" is invalid!',
    ERR_SECTION_EXIST: 'Section name "NAME" is already exist!',
    SECTION_BULK_IMPORTED: 'Section bulk imported successfully!',
    ERR_SECTION_NOT_ASSOCIATE_WITH_CLASS: 'Section name "SECTION" does not belongs to class(es)!',
    ERR_CAN_NOT_DELETE_DEFAULT_SECTION: 'Can not delete default Section!',
    ERR_STUDENT_ASSOCIATE_SECTION: 'Student "STUDENT_NAME" associate with Section "SECTION_NAME"!',
    SECTION_BULK_DELETED: 'Section bulk deleted successfully!',

    // Timetable
    ERR_TIMING_SET_NOT_FOUND: 'Timing Set "NAME" does not exist!',
    TIMING_SET_CREATED: 'Timing Set created successfully!',
    TIMING_SET_UPDATED: 'Timing Set updated successfully!',
    TIMING_SET_DELETED: 'Timing Set deleted successfully!',
    TIMING_SET_BULK_DELETED: 'Timing Sets deleted successfully!',
    ERR_TIMESLOT_CONFLICT: 'Slot Start time or End time conflicting with existing time-slot "TIME_SLOT"',
    ERR_TIMING_SET_ASSOCIATE_TIMING_SLOT: 'Timing Set associated with Timing Slot - "TIMING_SLOT"',
    ERR_TIMING_SET_COUNT_ASSOCIATE_TIMING_SLOT: '"COUNT" Timing Slot are associated with Timing Set',
    ERR_TIMING_SET_ASSOCIATE_CLASS_ROOM: 'Timing Set associated with Class Room - "CLASS_ROOM"',
    ERR_TIMING_SET_COUNT_ASSOCIATE_CLASS_ROOM: '"COUNT" Class Room are associated with Timing Set',
    ERR_TIMING_SET_ASSOCIATE_FACULTY: 'Timing Set associated with Faculty - "FACULTY_NAME"',
    ERR_TIMING_SET_ASSOCIATE_SUBJECT: 'Timing Set associated with Subject - "SUBJECT_NAME"',
    TIMETABLE_DELETED: 'Timetable deleted successfully!',

    TIMING_SLOT_CREATED: 'Timing Slot created successfully!',
    TIMING_SLOT_UPDATED: 'Timing Slot updated successfully!',
    TIMING_SLOT_DELETED: 'Timing Slot deleted successfully!',
    TIMING_SLOT_BULK_DELETED: 'Timing Slots deleted successfully!',
    ERR_TIMING_SLOT_ASSOCIATE_CLASS_ROOM: 'Timing Slot associated with Class Room - "CLASS_ROOM"',
    ERR_TIMING_SLOT_COUNT_ASSOCIATE_CLASS_ROOM: '"COUNT" Timing Slot are associated with Class Room',

    CLASSROOM_TIMINGSET_ALLOCATION_UPDATED: 'Class-room Timing-set updated successfully!',
    TIMETABLE_UPDATED: 'Timetable updated successfully!',
    ERR_TIMETABLE_FACULTY_TIMING_CONFLICT: 'Faculty timing(s) conflicted with Class-Room "CLASS_ROOM" - "WEEK_DAY"!',

    // Discount
    DISCOUNT_CREATED: 'Discount created successfully!',
    DISCOUNT_UPDATED: 'Discount updated successfully!',
    DISCOUNT_DELETED: 'Discount deleted successfully!',
    DISCOUNT_BULK_DELETED: 'Discounts deleted successfully!',
    DISCOUNT_STUDENT_ASSIGNED: 'Discounts assigned to students successfully!',

    // Group
    GROUP_CREATED: 'Group created successfully!',
    GROUP_UPDATED: 'Group updated successfully!',
    GROUP_DELETED: 'Group deleted successfully!',
    GROUP_BULK_DELETED: 'Groups deleted successfully!',
    ERR_GROUP_MEMBER_EXIST: 'Group Member "NAME" already exists!',
    GROUP_MEMBER_CREATED: 'Group member added successfully!',
    GROUP_MEMBER_UPDATED: 'Group member updated successfully!',
    GROUP_MEMBER_DELETED: 'Group member remove successfully!',

    // Fees
    FEES_TYPE_CREATED: 'Fees Type created successfully!',
    FEES_TYPE_UPDATED: 'Fees Type updated successfully!',
    FEES_TYPE_DELETED: 'Fees Type deleted successfully!',
    FEES_CREATED: 'Fees created successfully!',
    FEES_UPDATED: 'Fees updated successfully!',
    FEES_DELETED: 'Fees deleted successfully!',
    FEES_PAYMENT_CREATED: 'Fees Payment created successfully!',
    FEES_PAYMENT_BULK_CREATED: 'Fees Payment bulk created successfully!',
    FEES_PAID: 'Fees paid successfully!',
    FEES_PAYMENT_APPROVED: 'Fees Payment approved successfully!',
    ERR_FEES_TYPE_ASSOCIATE_FEES: 'Fees Type is associate with Fees - "FEES_NAMES"!',
    ERR_COUPON_CODE_NOT_FOUND: 'Coupon code not found!',
    FEES_CONFIG_CREATED: 'Fees Config created successfully!',
    FEES_CONFIG_UPDATED: 'Fees Config updated successfully!',
    FEES_CONFIG_DELETED: 'Fees Config deleted successfully!',
    BRANCH_CRON_CONFIG_UPDATED: 'Branch Config updated successfully!',
    LATE_FEES_CONFIG_UPDATED: 'Late Fees Config updated successfully!',

    //Fees Category
    ERR_FEES_CATEGORY_ASSOCIATE: 'Fees Category associate with Fees!',
    FEES_CATEGORY_CREATED: 'Fees Category created successfully!',
    FEES_CATEGORY_DELETED: 'Fees Category deleted successfully!',
    FEES_CATEGORY_UPDATED: 'Fees Category updated successfully!',

    // Class Room
    CLASS_ROOM_CREATED: 'Class Room created successfully!',
    CLASS_ROOM_UPDATED: 'Class Room updated successfully!',
    CLASS_ROOM_DELETED: 'Class Room deleted successfully!',
    CLASS_ROOM_BULK_DELETED: 'Class Rooms deleted successfully!',

    // Assignment Type
    ASSIGNMENT_TYPE_CREATED: 'Assignment Type created successfully!',
    ASSIGNMENT_TYPE_DELETED: 'Assignment Type deleted successfully!',
    ASSIGNMENT_TYPE_UPDATED: 'Assignment Type updated successfully!',
    ERR_ASSIGNMENT_ASSOCIATE_ASSIGNMENT_TYPE: 'Assignment "NAME" associate with this Assignment Type!',
    ASSIGNMENT_TYPE_BULK_DELETED: 'Assignment Type bulk deleted successfully!',

    // Task Type
    TASK_TYPE_CREATED: 'Task Type created successfully!',
    TASK_TYPE_DELETED: 'Task Type deleted successfully!',
    TASK_TYPE_UPDATED: 'Task Type updated successfully!',
    ERR_TASK_ASSOCIATE_TASK_TYPE: 'Task "NAME" associate with this Task Type!',
    TASK_TYPE_BULK_DELETED: 'Task Type bulk deleted successfully!',

    // Report-card Config
    REPORT_CARD_CONFIG_CREATED: 'Report-card Config created successfully!',
    REPORT_CARD_CONFIG_DELETED: 'Report-card Config deleted successfully!',
    REPORT_CARD_CONFIG_UPDATED: 'Report-card Config updated successfully!',
    ERR_TASK_ASSOCIATE_REPORT_CARD_CONFIG: 'Task "NAME" associate with this Report-card Config!',
    REPORT_CARD_CONFIG_BULK_DELETED: 'Report-card Config bulk deleted successfully!',

    // Leave Type
    LEAVE_TYPE_CREATED: 'Leave Type created successfully!',
    LEAVE_TYPE_DELETED: 'Leave Type deleted successfully!',
    LEAVE_TYPE_UPDATED: 'Leave Type updated successfully!',
    ERR_LEAVE_ASSOCIATE_LEAVE_TYPE: 'Leave "NAME" associate with this Leave Type!',
    LEAVE_TYPE_BULK_DELETED: 'Leave Type bulk deleted successfully!',

    // Activity Type
    ACTIVITY_TYPE_CREATED: 'Activity Type created successfully!',
    ACTIVITY_TYPE_DELETED: 'Activity Type deleted successfully!',
    ACTIVITY_TYPE_UPDATED: 'Activity Type updated successfully!',
    ERR_ACTIVITY_ASSOCIATE_ACTIVITY_TYPE: 'Activity "NAME" associate with this Activity Type!',
    ACTIVITY_TYPE_BULK_DELETED: 'Activity Type bulk deleted successfully!',

    // Exam Type
    EXAM_TYPE_CREATED: 'Exam Type created successfully!',
    EXAM_TYPE_DELETED: 'Exam Type deleted successfully!',
    EXAM_TYPE_UPDATED: 'Exam Type updated successfully!',
    ERR_EXAM_ASSOCIATE_EXAM_TYPE: 'Exam "NAME" associate with this Exam Type!',
    EXAM_TYPE_BULK_DELETED: 'Exam Type bulk deleted successfully!',

    // Plan
    PLAN_CREATED: 'Plan created successfully!',
    PLAN_DELETED: 'Plan deleted successfully!',
    PLAN_UPDATED: 'Plan updated successfully!',
    FREE_PLAN_ACTIVATED: 'Free plan activated, Please check your email for credentials!',
    ERR_FREE_PLAN_ALREADY_USED: 'You already purchased free Plan, please select another Plan!',
    PLAN_RAZORPAY_ORDER_CREATED: 'Plan order created successfully!',
    PLAN_RAZORPAY_PAYMENT_SUCCESS: 'Congratulations! Plan purchased successfully, Please check your email!',
    PLAN_RAZORPAY_PAYMENT_FAILED: 'Plan payment failed, Please try again!',
    ERR_PLAN_CALCULATE_UPGRADE_PLAN: 'Calculated data having some issue!',
    ERR_UPGRADE_PLAN: 'Please upgrade your plan!',
    PLAN_PLAN_UPGRADE: 'Congratulations! Plan upgrade successfully!',

    // Subject
    ERR_SUBJECT_ASSOCIATE: 'Subject associate with User(s)!',
    SUBJECT_CREATED: 'Subject created successfully!',
    SUBJECT_DELETED: 'Subject deleted successfully!',
    SUBJECT_UPDATED: 'Subject updated successfully!',
    ERR_INVALID_SUBJECT: 'Subject name "NAME" is invalid!',
    ERR_COMPULSORY_INVALID_SUBJECT: 'Compulsory Subject name "NAME" is invalid!',
    ERR_OPTIONAL_INVALID_SUBJECT: 'Optional Subject name "NAME" is invalid!',
    ERR_PRACTICAL_INVALID_SUBJECT: 'Practical Subject name "NAME" is invalid!',
    ERR_ADDITIONAL_INVALID_SUBJECT: 'Additional Subject name "NAME" is invalid!',
    ERR_SUBJECT_EXIST: 'Subject name "NAME" is already exist!',
    ERR_SUBJECT_CODE_EXIST: 'Subject code "CODE" is already exist!',
    SUBJECT_BULK_IMPORTED: 'Subject bulk imported successfully!',
    ERR_SUBJECT_NOT_ASSOCIATE_WITH_CLASS: 'Subject name "SUBJECT" does not belongs to class(es)!',
    ERR_SUBJECT_TYPE_NOT_ASSOCIATE_WITH_CLASS: '{{TYPE}} Subject name {{SUBJECT}} does not belongs to class(es)!',
    ERR_SUBJECT_NOT_IN_CAO: 'Practical Subject name "SUBJECT" must be a Compulsory, Additional or Optional Subject!',
    ERR_SUBJECT_NOT_EDUCATION: 'Subject name "SUBJECT" is not an Educational Subject!',
    ERR_STUDENT_ASSOCIATE_SUBJECT: 'Student "STUDENT_NAME" associate with Subject "SUBJECT_NAME"!',
    ERR_FACULTY_ASSOCIATE_SUBJECT: 'Faculty "NAME" associate with this Subject!',
    SUBJECT_BULK_DELETED: 'Subject bulk deleted successfully!',

    // Class
    CLASS_NAME_DUPLICATE: 'Same Class name used in more than one record!',
    ERR_CLASS_ASSOCIATE: 'Class associate with User(s)!',
    CLASS_CREATED: 'Class created successfully!',
    CLASS_DELETED: 'Class deleted successfully!',
    CLASS_UPDATED: 'Class updated successfully!',
    ERR_INVALID_CLASS: 'Class name "NAME" is invalid!',
    CLASS_BULK_IMPORTED: 'Class bulk imported successfully!',
    ERR_CLASS_EXIST: 'Class name "NAME" is already exist!',
    ERR_STUDENT_ASSOCIATE_CLASS: 'Student "NAME" associate with this Class!',
    ERR_FACULTY_ASSOCIATE_CLASS: 'Faculty "NAME" associate with this Class!',
    CLASS_BULK_DELETED: 'Class bulk deleted successfully!',
    ERR_INVALID_HOUSE: 'House name "NAME" is invalid!',
    ERR_INVALID_GENDER: 'Gender "NAME" is invalid!',
    ERR_INVALID_ISNEWSTUDENT: "Please enter valid isNewStudent like 'Yes, No!",
    ERR_INVALID_ISRTE: "Please enter valid isRTE like 'Yes, No!",
    ERR_INVALID_ISACTIVITY: "Please enter valid isActivity like 'Yes, No!",


    // Board
    ERR_BOARD_ASSOCIATE: 'Board associate with User(s)!',
    BOARD_CREATED: 'Board created successfully!',
    BOARD_DELETED: 'Board deleted successfully!',
    BOARD_UPDATED: 'Board updated successfully!',
    ERR_INVALID_BOARD: 'Board name "NAME" is invalid!',
    BOARD_BULK_IMPORTED: 'Board bulk imported successfully!',
    ERR_BOARD_EXIST: 'Board name "NAME" is already exist!',
    ERR_BOARD_CODE_EXIST: 'Board code "CODE" is already exist!',
    ERR_STUDENT_ASSOCIATE_BOARD: 'Student "NAME" associate with this Board!',
    ERR_FACULTY_ASSOCIATE_BOARD: 'Faculty "NAME" associate with this Board!',
    BOARD_BULK_DELETED: 'Board bulk deleted successfully!',
    ERR_STUDENT_ASSOCIATE_FEES: 'Student "NAME" associate with this Fees!',


    // Calender Category
    ERR_CALENDER_CATEGORY_ASSOCIATE: 'Calender Category associate with Calender!',
    CALENDER_CATEGORY_CREATED: 'Calender Category created successfully!',
    CALENDER_CATEGORY_DELETED: 'Calender Category deleted successfully!',
    CALENDER_CATEGORY_UPDATED: 'Calender Category updated successfully!',

    // User Reminder
    USERREMINDER_CREATED: 'User Reminder created successfully!',
    USERREMINDER_DELETED: 'User Reminder deleted successfully!',
    USERREMINDER_UPDATED: 'User Reminder updated successfully!',

    // School
    ERR_SCHOOL_ASSOCIATE: 'School associate with User(s)!',
    SCHOOL_CREATED: 'School created successfully!',
    SCHOOL_DELETED: 'School deleted successfully!',
    SCHOOL_UPDATED: 'School updated successfully!',
    ERR_INVALID_SCHOOL: 'School name "NAME" is invalid!',
    SCHOOL_BULK_IMPORTED: 'School bulk imported successfully!',
    ERR_SCHOOL_EXIST: 'School name "NAME" is already exist!',
    ERR_STUDENT_ASSOCIATE_SCHOOL: 'Student "NAME" associate with this School!',
    ERR_FACULTY_ASSOCIATE_SCHOOL: 'Faculty "NAME" associate with this School!',
    SCHOOL_BULK_DELETED: 'School bulk deleted successfully!',

    // Holiday
    HOLIDAY_CREATED: 'Holiday created successfully!',
    HOLIDAY_DELETED: 'Holiday deleted successfully!',
    HOLIDAY_UPDATED: 'Holiday updated successfully!',
    HOLIDAY_BULK_DELETED: 'Holiday bulk deleted successfully!',
    HOLIDAY_BULK_IMPORTED: 'Holiday bulk imported successfully!',
    ERR_SELECTED_DATE_HOLIDAY: 'Selected date is Holiday, Are you sure?',

    // Bank
    ERR_BANK_ASSOCIATE: 'Bank associate with User(s)!',
    BANK_CREATED: 'Bank created successfully!',
    BANK_DELETED: 'Bank deleted successfully!',
    BANK_UPDATED: 'Bank updated successfully!',
    ERR_INVALID_BANK: 'Bank name "NAME" is invalid!',
    BANK_BULK_IMPORTED: 'Bank bulk imported successfully!',
    ERR_BANK_EXIST: 'Bank name "NAME" is already exist!',
    ERR_FEES_PAYMENT_ASSOCIATE_BANK: 'Fees Payment associate with this Bank!',
    ERR_FACULTY_ASSOCIATE_BANK: 'Faculty "NAME" associate with this Bank!',
    BANK_BULK_DELETED: 'Bank bulk deleted successfully!',

    // Caste Category
    ERR_CASTE_CATEGORY_ASSOCIATE: 'Caste Category associate with User(s)!',
    CASTE_CATEGORY_CREATED: 'Caste Category created successfully!',
    CASTE_CATEGORY_DELETED: 'Caste Category deleted successfully!',
    CASTE_CATEGORY_UPDATED: 'Caste Category updated successfully!',
    ERR_INVALID_CASTE_CATEGORY: 'Caste Category name "NAME" is invalid!',
    CASTE_CATEGORY_BULK_IMPORTED: 'Caste Category bulk imported successfully!',
    ERR_CASTE_CATEGORY_EXIST: 'Caste Category name "NAME" is already exist!',
    ERR_FEES_PAYMENT_ASSOCIATE_CASTE_CATEGORY: 'Fees Payment associate with this Caste Category!',
    ERR_STUDENT_ASSOCIATE_CASTE_CATEGORY: '{{COUNT}} Students associate with this Caste Category!',
    ERR_FACULTY_ASSOCIATE_CASTE_CATEGORY: 'Faculty "NAME" associate with this Caste Category!',
    CASTE_CATEGORY_BULK_DELETED: 'Caste Category bulk deleted successfully!',
    ERR_EXPENSES_ASSOCIATE_EXPENSE_CATEGORY: 'Expenses are associated with this Expense Category!',
    ERR_BUS_STOP_ASSOCIATE_BUS: 'Buses are associated with this Bus Stop!',

    // Religion
    ERR_RELIGON_ASSOCIATE: 'Religion associate with User(s)!',
    RELIGON_CREATED: 'Religion created successfully!',
    RELIGON_DELETED: 'Religion deleted successfully!',
    RELIGON_UPDATED: 'Religion updated successfully!',
    ERR_INVALID_RELIGON: 'Religion name "NAME" is invalid!',
    ERR_INVALID_RELATION: 'Relation name "NAME" is invalid!',
    RELIGON_BULK_IMPORTED: 'Religion bulk imported successfully!',
    ERR_RELIGON_EXIST: 'Religion name "NAME" is already exist!',
    ERR_FEES_PAYMENT_ASSOCIATE_RELIGON: 'Fees Payment associate with this Religion!',
    ERR_FACULTY_ASSOCIATE_RELIGON: 'Faculty "NAME" associate with this Religion!',
    RELIGON_BULK_DELETED: 'Religion bulk deleted successfully!',

    // Departmental Work
    ERR_DEPARTMENTAL_WORK_ASSOCIATE: 'Departmental Work associate with User(s)!',
    DEPARTMENTAL_WORK_CREATED: 'Departmental Work created successfully!',
    DEPARTMENTAL_WORK_DELETED: 'Departmental Work deleted successfully!',
    DEPARTMENTAL_WORK_UPDATED: 'Departmental Work updated successfully!',
    ERR_DEPARTMENTAL_WORK_NOT_FOUND: 'Departmental Work "NAME" does not exist!',

    // Academic Year
    ERR_ACADEMIC_YEAR_ASSOCIATE: 'Academic Year associate with User(s)!',
    ACADEMIC_YEAR_CREATED: 'Academic Year created successfully!',
    ACADEMIC_YEAR_DELETED: 'Academic Year deleted successfully!',
    ACADEMIC_YEAR_UPDATED: 'Academic Year updated successfully!',
    ERR_DEFAULT_YEAR_SELECTED: 'Default Academic Year already existed!',
    ERR_CANNOT_DELETE_DEFAULT: 'Can not delete default Academic Year!',

    // Student logs
    STUDENT_LOGS_CREATED: 'Student Logs created successfully!',
    STUDENT_LOGS_DELETED: 'Student Logs deleted successfully!',
    STUDENT_LOGS_UPDATED: 'Student Logs updated successfully!',
    // student individual report
    ERR_STUDENT_DATA_NOT_FOUND: 'Student data not found for selected period!',
    ERR_STUDENT_NOT_FOUND: 'Student not found.',

    // Exam
    ERR_EXAM_NOT_FOUND: 'Exam not found!',
    ERR_CLASS_NOT_FOUND: 'Class not found!',
    ERR_SECTION_NOT_FOUND: 'Section not found!',
    ERR_SUBJECT_NOT_FOUND: 'Subject not found!',
    ERR_LOCATION_NOT_FOUND: 'Location not found!',
    ERR_BOARD_NOT_FOUND: 'Board not found!',
    EXAM_CREATED: 'Exam created successfully!',
    EXAM_DELETED: 'Exam deleted successfully!',
    EXAM_UPDATED: 'Exam updated successfully!',
    EXAM_BULK_IMPORTED: 'Exam bulk imported successfully!',
    EXAM_BULK_DELETED: 'Exam bulk deleted successfully!',
    EXAM_BULK_UPDATE_STATUS: 'Exam status updated successfully!',
    ERR_EXAM_TYPE_NOT_FOUND: 'Exam Type not found!',
    ERR_EXAM_DATE_NOT_FOUND: 'Exam Date not found!',
    ERR_EXAM_START_TIME_NOT_FOUND: 'Exam Start-time not found!',
    ERR_EXAM_END_TIME_NOT_FOUND: 'Exam End-time not found!',
    ERR_EXAM_CLASS_NOT_FOUND: 'Exam Class not found!',
    ERR_EXAM_LOCATION_NOT_FOUND: 'Exam Location not found!',
    ERR_EXAM_BOARD_NOT_FOUND: 'Exam Board not found!',
    ERR_EXAM_SUBJECT_NOT_FOUND: 'Exam Subject not found!',
    ERR_EXAM_TOTAL_MARKS_NOT_FOUND: 'Exam Total-marks not found!',
    ERR_EXAM_PASSING_MARKS_NOT_FOUND: 'Exam Passing-marks not found!',
    ERR_EXAM_SECTION_NOT_FOUND: 'Exam Section not found!',
    ERR_EXAM_CAN_NOT_LIVE: '"NAME" exam has been cancelled, you cannot Live it, instead you can delete this exam!',
    ERR_EXAM_CAN_NOT_CANCEL: '"NAME" exam is in Draft, you cannot cancel it, instead you can delete this exam!',
    ERR_EXAM_CAN_NOT_DELETE: '"NAME" exam is marked as Live, you cannot delete it, instead you can cancel this exam!',
    ERR_EXAM_CANCELLED: 'Exam has been cancelled!',
    ERR_EXAM_ALREADY_GIVEN: 'Exam already given!',
    ERR_EXAM_NOT_AVAILABLE: 'Exam is not available at this moment, Please try again later!',
    EXAM_STUDENT_ELIGIBLE: 'Student is eligible for Exam!',
    ERR_EXAM_STUDENT_CONFLICT: 'Exam is not for selected Student',
    ERR_EXAM_TIME_CONFLICT: 'Exam is Over!',
    ERR_EXAM_SUBMIT_RESTRICT: 'Sorry, You can not submit your exam!',
    EXAM_SUBMITTED_SUCCESS: 'Exam paper submitted successfully!',
    ERR_SUBJECT_MARK_LIMIT_EXCEED: "Total weightage for this subject is: ALLOWED_MARKS. Already used: USED_MARKS. Remaining: REMAINING_MARKS.",

    // Question paper
    ERR_EXAM_STARTED: 'The question paper cannot be changed because the exam was started!',
    ERR_TOTAL_MARK_LIMIT_EXCEED: 'Total mark limit exceed!',
    QUESTIONS_IMPORTED_SUCCESS: 'Questions imported successfully!',
    QUESTION_UPDATED: 'Question Updated',
    QUESTION_CREATED: 'Question Created!',
    ERR_EXAM_HAS_NO_QUESTION: 'There is no exam paper available!',
    ERR_QUESTION_PAPER_NOT_FOUND: 'Question Paper is not set yet!',
    ERR_QUESTION_PAPER_WEIGHTAGE_CONFLICT: 'Weightage total can not greater than Exam total which is ',

    // Exam mark
    MARKS_CREATION_SUCCESS: 'Marks Successfully Created',

    // Setting
    SETTING_UPDATED: 'Setting updated successfully!',

    // Notification Configuration
    NOTIFICATION_CONFIG_UPDATED: 'Notification Configuration updated successfully!',

    // Zoom Meeting
    ZOOM_USER_ALREADY_CREATED: 'Zoom User already created with your email id, Please check your email and verify you email!',
    ZOOM_USER_CREATED_SUCCESS: 'Zoom User created, Please verify your email "EMAIL"!',
    ZOOM_MEETING_USER_CREATED_SUCCESS: 'Zoom User created, Please verify your email "EMAIL" to create or update meeting!',
    ZOOM_MEETING_VERIFY_USER: 'Please verify your email "EMAIL" to create or update meeting!',
    ERR_ZOOM_MEETING: 'Error in meeting!',
    ZOOM_MEETING_CREATED: 'Meeting created!',
    ZOOM_MEETING_UPDATED: 'Meeting updated!',
    ZOOM_MEETING_DELETED: 'Meeting deleted!',
    ZOOM_API_KEY: 'Y2U3ddQ8TQOnzUvk-_MIvw',
    ZOOM_API_SECRET: 'AqAYcGBUde8AP1z5eCx6bCJKCpzTxQrPTeHF',
    ZOOM_CREATE_MEETING_API_ENDPOINT: 'https://api.zoom.us/v2/users/{{email}}/meetings',
    ZOOM_UPDATE_MEETING_API_ENDPOINT: 'https://api.zoom.us/v2/users/{{email}}/meetings/',
    ZOOM_DELETE_MEETING_API_ENDPOINT: 'https://api.zoom.us/v2/meetings/',
    ZOOM_CREATE_USER: 'https://api.zoom.us/v2/users',
    ZOOM_GET_USER: 'https://api.zoom.us/v2/users/',
    ZOOM_CREATE_MEETING_OPTIONS: {
        // "schedule_for": "ashithingrajiya@gmail.com",
        timezone: 'Asia/Calcutta',
        // "recurrence": {
        //   "type": "integer",
        //   "repeat_interval": "integer",
        //   "weekly_days": "string",
        //   "monthly_day": "integer",
        //   "monthly_week": "integer",
        //   "monthly_week_day": "integer",
        //   "end_times": "integer",
        //   "end_date_time": "string [date-time]"
        // },
        settings: {
            host_video: true,
            participant_video: true,
            cn_meeting: false,
            in_meeting: true,
            join_before_host: true,
            mute_upon_entry: true,
            watermark: true,
            use_pmi: false,
            approval_type: 0,
            registration_type: 1,
            audio: 'both',
            auto_recording: 'none',
            //   "enforce_login": false,
            //   "enforce_login_domains": "string",
            //   "alternative_hosts": "string",
            //   "global_dial_in_countries": [
            //     "string"
            //   ],
            registrants_email_notification: false,
        },
    },

    // Setup Assistant
    SETUP_ASSISTANT_INIT_DATA: [
        {
            Index: 1,
            Title: 'Create Section',
            Content: 'Selecting this option allows you to add, delete or edit the list of sections as per your requirements.',
            IsVisited: false,
            Module: 'Sections',
            IsCreated: false,
            Icon: 'assets/media/svg/bnspur/sections.svg',
        },
        {
            Index: 2,
            Title: 'Create Subject',
            Content: 'This enables you to add, delete or edit the list of subjects, and add the study materials for the students.',
            IsVisited: false,
            Module: 'Subjects',
            IsCreated: false,
            Icon: 'assets/media/svg/bnspur/subjects.svg',
        },
        {
            Index: 3,
            Title: 'Create Classes',
            Content: 'Going ahead with this option will help you add or modify the list of classes and enroll the students accordingly.',
            IsVisited: false,
            Module: 'Classes',
            IsCreated: false,
            Icon: 'assets/media/svg/bnspur/class.svg',
        },
        {
            Index: 4,
            Title: 'Create Principal',
            Content:
                'This allows you to create a specific profile of the principal of the school that enables parents to contact her directly in case of any need',
            IsVisited: false,
            Module: 'Principals',
            IsCreated: false,
            Icon: 'assets/media/svg/bnspur/principals.svg',
        },
        {
            Index: 5,
            Title: 'Create Admin',
            Content:
                'Selecting this option enables you to create a particular profile of the one who administers the school, and all the queries will get responded here.',
            IsVisited: false,
            Module: 'Admin And Management',
            IsCreated: false,
            Icon: 'assets/media/svg/bnspur/admin-and-management.svg',
        },
        {
            Index: 6,
            Title: 'Create Faculties',
            Content:
                'Create a profile for each one of your faculties including the detail of which subject they teach and which class they manage.',
            IsVisited: false,
            Module: 'Faculties',
            IsCreated: false,
            Icon: 'assets/media/svg/bnspur/faculties.svg',
        },
        {
            Index: 7,
            Title: 'Create Students',
            Content:
                'Enroll the students of your school and create their profiles that provide information like their class, section, roll number, and their academic report.',
            IsVisited: false,
            Module: 'Students',
            IsCreated: false,
            Icon: 'assets/media/svg/bnspur/students.svg',
        },
    ],
    SETUP_ASSISTANT_CREATE_STUDENT_INDEX: 7,
    SETUP_ASSISTANT_CREATE_FACULTY_INDEX: 6,
    SETUP_ASSISTANT_CREATE_ADMIN_INDEX: 5,
    SETUP_ASSISTANT_CREATE_PRINCIPAL_INDEX: 4,
    SETUP_ASSISTANT_CREATE_CLASS_INDEX: 3,
    SETUP_ASSISTANT_CREATE_SUBJECT_INDEX: 2,
    SETUP_ASSISTANT_CREATE_SECTION_INDEX: 1,

    // Admission
    ADMISSION_CREATED: 'Admission created successfully!',
    ADMISSION_UPDATED: 'Admission updated successfully!',
    ADMISSION_DELETED: 'Admission deleted successfully!',

    // Admission
    OTHERINQUIRY_CREATED: 'Other Inquiry created successfully!',
    OTHERINQUIRY_UPDATED: 'Other Inquiry updated successfully!',
    OTHERINQUIRY_DELETED: 'Other Inquiry deleted successfully!',

    // Buses
    BUS_CREATED: 'Bus created successfully!',
    BUS_UPDATED: 'Bus updated successfully!',
    BUS_DELETED: 'Bus deleted successfully!',

    // Bus Stops
    BUS_STOP_CREATED: 'Bus Stop created successfully!',
    BUS_STOP_UPDATED: 'Bus Stop updated successfully!',
    BUS_STOP_DELETED: 'Bus Stop deleted successfully!',

    // Expense Category
    ERR_EXPENSE_CATEGORY_ASSOCIATE: 'Expense Category associate with User(s)!',
    EXPENSE_CATEGORY_CREATED: 'Expense Category created successfully!',
    EXPENSE_CATEGORY_DELETED: 'Expense Category deleted successfully!',
    EXPENSE_CATEGORY_UPDATED: 'Expense Category updated successfully!',
    ERR_INVALID_EXPENSE_CATEGORY: 'Expense Category name "NAME" is invalid!',
    EXPENSE_CATEGORY_BULK_IMPORTED: 'Expense Category bulk imported successfully!',
    ERR_EXPENSE_CATEGORY_EXIST: 'Expense Category name "NAME" is already exist!',
    ERR_FEES_PAYMENT_ASSOCIATE_EXPENSE_CATEGORY: 'Fees Payment associate with this Expense Category!',
    ERR_FACULTY_ASSOCIATE_EXPENSE_CATEGORY: 'Faculty "NAME" associate with this Expense Category!',
    EXPENSE_CATEGORY_BULK_DELETED: 'Expense Category bulk deleted successfully!',

    // Course Messages
    ERR_COURSE_COUNT_ASSOCIATE_TOPICS: '"COUNT" Topics are associated with "TITLE"',
    COURSE_CREATED: 'Course created successfully!',
    COURSE_DELETED: 'Course deleted successfully!',
    COURSE_UPDATED: 'Course updated successfully!',
    COURSE_BULK_DELETED: 'Course bulk deleted successfully!',
    COURSE_ENROLLED: 'Course enrolled successfully!',
    COURSE_PROGRESS: 'Subtopic marked as completed!',
    COURSE_TITLE_ALREADY_EXISTS: 'Course title already exist',

    // CourseTopic Messages
    ERR_COURSE_TOPIC_COUNT_ASSOCIATE_TOPICS: '"COUNT" subtopics are associated with "TITLE"',
    COURSE_TOPIC_CREATED: 'Topic created successfully!',
    COURSE_TOPIC_DELETED: 'Topic deleted successfully!',
    COURSE_TOPIC_UPDATED: 'Topic updated successfully!',
    COURSE_TOPIC_BULK_DELETED: 'Topic bulk deleted successfully!',

    // Course Subtopic
    COURSE_SUB_TOPIC_BULK_DELETED: 'Subtopic bulk deleted successfully!',
    COURSE_SUB_TOPIC_CREATED: 'Subtopic created successfully!',
    COURSE_SUB_TOPIC_DELETED: 'Subtopic deleted successfully!',
    COURSE_SUB_TOPIC_UPDATED: 'Subtopic updated successfully!',

    // Course FAQ
    COURSE_FAQ_BULK_DELETED: 'FAQ bulk deleted successfully!',
    COURSE_FAQ_CREATED: 'FAQ created successfully!',
    COURSE_FAQ_DELETED: 'FAQ deleted successfully!',
    COURSE_FAQ_UPDATED: 'FAQ updated successfully!',

    // STUDY REPORT
    MONTHLY_STUDY_REPORT: 'Study Report added successfully!',
    MONTHLY_STUDY_REPORT_UPDATED: 'Study Report updated successfully!',
    MONTHLY_STUDY_REPORT_DELETED: 'Study Report deleted successfully!',
    MONTHLY_STUDY_REPORT_NOT_FOUND: 'Study Report not found!',

    // HEALTH REPORT
    MONTHLY_HEALTH_REPORT_ADDED: 'Health Report added successfully!',
    MONTHLY_HEALTH_REPORT_UPDATED: 'Health Report updated successfully!',
    MONTHLY_HEALTH_REPORT_DELETED: 'Health Report deleted successfully!',
    MONTHLY_HEALTH_REPORT_NOT_FOUND: 'Health Report not found!',

    // Branch
    FOOD_MENU_CREATED: 'FoodMenu created successfully!',
    FOOD_MENU_UPDATED: 'FoodMenu updated successfully!',
    FOOD_MENU_DELETED: 'FoodMenu deleted successfully!',
    FOOD_MENU_BULK_DELETED: 'FoodMenu deleted successfully!',

    // SUPER STAR
    SUPERSTAR_CREATED: 'SuperStar created successfully!',
    SUPERSTAR_DELETED: 'SuperStar deleted successfully!',
    SUPERSTAR_UPDATED: 'SuperStar updated successfully!',
    SUPERSTAR_BULK_DELETED: 'SuperStar bulk deleted successfully!',

    HEALTH_AND_MEDICAL_UPDATED: 'Health And Medical Info updated successfully!',
    HEALTH_AND_MEDICAL_DELETED: 'Health And Medical Info deleted successfully!',
    HEALTH_AND_MEDICAL_CREATED: 'Health And Medical Info created successfully!',

    // House
    ERR_INVALID_HOUSE_NAME: 'Invalid House Name Or already exists',
    ERR_STUDENT_ASSOCIATE_HOUSE: 'Student "NAME" associate with this House!',


    // GatePass
    ERR_START_END_DATE_REQUIRE: 'Both startDate and endDate are required',


    //Canteen Menu
    CANTEEN_MENU_CREATED: 'Menu created successfully!',
    CANTEEN_MENU_UPDATED: 'Menu updated successfully!',
    CANTEEN_MENU_DELETED: 'Menu deleted successfully!',
    CANTEEN_MENU_RATE_NEGATIVE: "Rate cannot be negative",
    CANTEEN_MENU_START_DATE_AFTER_END_DATE: "Start date cannot be after end date",
    ERR_CANTEEN_MENU_ASSOCIATED_ORDER: 'Canteen Menu associated with existing orders - "ORDERID"',
    CANTEEN_MENU_NOT_FOUND: "Canteen menu not found!",

    //Canteen Order
    CANTEEN_ORDER_CREATED: "Canteen order placed successfully",
    ERR_CANTEEN_ORDER_ALREADY_BOOKED: "Meal is already booked or In processing for the following dates - BOOKEDDATES",
    CANTEEN_ATTENDANCE_UPDATED_SUCCESSFULLY: 'Canteen Attendance Updated Successfully',

    // User Session
    USER_SESSION_NOT_FOUND: "User session not found!",
    USER_SESSION_DELETE_SUCCESSFULLY: "User-sessions deleted successfully.",
    ALL_USER_SESSION_DELETE_SUCCESSFULLY: "All user-session deleted successfully.",

    //Online Lecture
    ONLINE_LECTURE_CREATED: 'Online Lecture created successfully!',
    ONLINE_LECTURE_UPDATED: 'Online Lecture updated successfully!',
    ONLINE_LECTURE_DELETED: 'Online Lecture deleted successfully!',
    SUCCESS_ONLINE_LECTURE_BY_ID: 'Online Lecture By Id Get Successfully',
});
