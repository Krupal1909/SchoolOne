// ref -  https://github.com/adrai/enum
const Enum = require('enum');

module.exports = {
    InquiryStatus: new Enum({
        Lead: 1,
        OnProcess: 2,
        Converted: 3,
        NotConverted: 4,
    }),
    CalculationType: new Enum({
        Average: 1,
        Highest: 2,
        Flat: 3,
    }),

    TransactionBillType: new Enum({
        'Non Taxable': 1,
        Taxable: 2,
    }),

    TransactionTaxAmountType: new Enum({
        Included: 1,
        Excluded: 2,
    }),

    EventType: new Enum({
        Paid: 1,
        UnPaid: 2,
    }),

    IncomeExpenseCategoryType: new Enum({
        Income: 1,
        Expense: 2,
        CashOnHand: 3,
        EventBooking: 4,
    }),

    Priority: new Enum({
        Low: 1,
        Medium: 2,
        High: 3,
    }),

    SupportStatus: new Enum({
        Pending: 1,
        Resolve: 2,
        Withdraw: 3,
        ReOpen: 4,
    }),

    FeedbackType: new Enum({
        Mcq: '1',
        Paragraph: '2',
        Rating: '3',
    }),

    PaymentType: new Enum({
        Credit: 0,
        Debit: 1,
    }),

    ConditionType: new Enum({
        Old: 0,
        New: 1,
    }),

    DiscussionForum: new Enum({
        Active: 1,
        InActive: 0,
    }),

    TypeOfMember: new Enum({
        Alumina: 1,
        Student: 2,
        Both: 3,
    }),

    IdeaStatus: new Enum({
        Pending: 0,
        Approved: 1,
        Rejected: 2,
    }),
    PostType: new Enum({
        College: 1,
        Batch: 2,
        Alumni: 3,
    }),

    LostAndFoundStatus: new Enum({
        Lost: 0,
        Found: 1,
    }),

    SubjectType: new Enum({
        Compulsory: 1,
        Optional: 2,
        Additional: 3,
        Practical: 4,
    }),
    SubjectPreference: new Enum({
        Optional: 1,
        Additional: 2,
        Compulsory: 3,
        NonEducational: 4,
    }),

    NewSubjectPreference: new Enum({
        Educational: 1,
        NonEducational: 2,
    }),

    ShowGradeAndMarksOptions: new Enum({
        Both: 1,
        OnlyMarks: 2,
        OnlyGrade: 3,
    }),
    ShowDistinctionOptions: new Enum({
        Both: 1,
        OnlyCompulsory: 2,
        OnlyOptional: 3,
    }),
    UserRole: new Enum({
        SuperAdmin: 1,
        Institute: 2,
        Branch: 3,
        Principal: 4,
        Admin: 5,
        Faculty: 6,
        Student: 7,
        Driver: 8,
        Parent: 9,
        CrmBranch: 11,
        CrmCounsellor: 12,
        CrmLead: 13,
    }),
    FeesStatus: new Enum({
        Pending: 1,
        Approved: 2,
        Rejected: 3,
    }),
    FeesType: new Enum({
        Lumpsum: 1,
        PartPayment: 2,
        OnlineMode: 3,
    }),
    ForStudent: new Enum({
        Old: 1,
        New: 2,
        Both: 3,
    }),
    FeesPaymentStatus: new Enum({
        Pending: 1,
        Paid: 2,
        PDC: 3,
        Failed: 4,
        Processing: 5,
    }),
    AmountFilterType: new Enum({
        GreaterThen: 1,
        LessThen: 2,
        Equal: 3,
    }),
    FeesRazorpayStatus: new Enum({
        Created: 1, // Pending
        Authorized: 2,
        Captured: 3,
        Refunded: 4,
        Failed: 5,
    }),
    FeesPaymentMethod: new Enum({
        Cheque: 1,
        Cash: 2,
        Online: 3,
        Razorpay: 4,
    }),
    DiscountType: new Enum({
        Direct: 0,
        Percentage: 1,
    }),
    UserStatus: new Enum({
        PasswordResetRequired: 1,
        PasswordUpdated: 2,
        Activated: 3,
        Alumni: 4,
        Blocked: 5,
    }),
    QuestionType: new Enum({
        MCQ: 1,
        MultipleAnswer: 2,
        Descriptive: 3,
    }),
    InventoryStatus: new Enum({
        Pending: 1,
        Issued: 2,
        Rejected: 3,
    }),
    ZoomMeetingType: new Enum({
        InstantMeeting: 1,
        ScheduledMeeting: 2,
        RecurringMeetingWithNoFixedTime: 3,
        RecurringMeetingWithFixedTime: 8,
    }),
    NotificationStatus: new Enum({
        Pending: 1,
        Read: 2,
        Opened: 3,
    }),
    AuditAction: new Enum({
        Visited: 1,
        Created: 2,
        Updated: 3,
        Deleted: 4,
        BulkCreated: 5,
        Viewed: 6,
        Uploaded: 7,
        Submitted: 8,
        Generated: 9,
        LoggedIn: 10,
        ResetPassword: 11,
        BulkDeleted: 12,
        Paid: 13,
        Rejected: 14,
        Approved: 15,
        Exported: 16,
        BulkEmailed: 17,
        BulkUpdated: 18,
        BulkAlumina: 19,
        Enrolled: 20,
    }),
    SyllabusStatus: new Enum({
        Pending: 1,
        InProgress: 2,
        Completed: 3,
    }),
    ExamStatus: new Enum({
        Draft: 1,
        Live: 2,
        Cancelled: 3,
    }),
    ClientQueryStatus: new Enum({
        Pending: 1,
        InProgress: 2,
        Resolved: 3,
    }),
    EmailLogStatus: new Enum({
        Success: 1,
        Failed: 2,
    }),
    ReportStatus: new Enum({
        Pending: 1,
        Generated: 2,
        Failed: 3,
    }),
    ComplaintStatus: new Enum({
        Pending: 1,
        InProgress: 2,
        Resolved: 3,
    }),
    AttendanceStatus: new Enum({
        Present: 1,
        PresentButNotAttentive: 2,
        VideoOff: 3,
        Absent: 4,
        OnLeave: 5,
    }),
    StudentAssessmentType: new Enum({
        Current: 1,
        Overall: 2,
    }),
    IdCardStatus: new Enum({
        Pending: 1,
        Generated: 2,
        Failed: 3,
    }),
    ReportCardStatus: new Enum({
        Pending: 1,
        Generated: 2,
        Failed: 3,
    }),
    HallTicketStatus: new Enum({
        Pending: 1,
        Generated: 2,
        Failed: 3,
    }),
    Gender: new Enum({
        Male: 1,
        Female: 2,
        Other: 3,
    }),
    MessageStatus: new Enum({
        UnRead: 1,
        Read: 2,
        Other: 3,
    }),
    CronDuration: new Enum({
        EveryDay: 1,
        EveryWeek: 2,
        Every15Day: 3,
        EveryMonth: 4,
    }),
    CronModule: new Enum({
        FeeReport: 1,
        AttendanceReport: 2,
    }),
    FileNameFormat: new Enum({
        RollNo: 1,
        EnrolmentNo: 2,
        MobileFirstName: 3,
    }),
    WeekDays: new Enum({
        Monday: 1,
        Tuesday: 2,
        Wednesday: 3,
        Thursday: 4,
        Friday: 5,
        Saturday: 6,
        Sunday: 7,
    }),
    ActivityStatus: new Enum({
        Pending: 1,
        Approved: 2,
        Rejected: 3,
    }),
    NewComplaintStatus: new Enum({
        Open: 1,
        InProgress: 2,
        Closed: 3,
        ReOpen: 4,
    }),
    EventStatus: new Enum({
        Pending: 1,
        Approved: 2,
        Rejected: 3,
    }),
    NoticeBoardStatus: new Enum({
        Pending: 1,
        Approved: 2,
        Rejected: 3,
    }),
    ProjectType: new Enum({
        School: 1,
        College: 2,
    }),
    EventBookingStatus: new Enum({
        Paid: 1,
        Unpaid: 2,
    }),
    NewEventStatus: new Enum({
        Active: 1,
        Completed: 2,
    }),
    //Rte Filter For Fees Report
    RTEFilter: new Enum({
        All: 1,
        True: 2,
        False: 3,
    }),
    //RTEType
    RTEType: new Enum({
        WithActivity: 1,
        WithoutActivity: 2,
        Both: 3,
    }),
    CanteenPaymentStatus: new Enum({
        Pending: 1,
        Processing: 2,
        Paid: 3,
        Refunded: 4,
        Failed: 5,
    }),
    //Canteen Attandence Status
    CanteenAttendanceStatus: new Enum({
        NotRecieved: 1,
        Recieved: 2,
    }),
    //Certificate Generate Type
    CertificateType: new Enum({
        Bonafide: 1,
        Transfer: 2,
        SchoolLeaving: 3,
        FirstAttemptCertificate: 4,
    }),

    QualificationType: new Enum({
        SSC: 1,
        HSC: 2,
        Primary: 3, 
        Secondary: 4,
        HigherSecondary: 5
    }),

    ModuleType: new Enum({
        Group: 1,
        Module: 2,
        Right: 3
    }),

    // The type of order received from webhook.
    PaymentOrderType: {
        FeesTransaction: 1,
        RazorPayPayment: 2,
    },

    // Type of order for RazorPayPayment table
    RazorpayOrderType: {
        EventBooking: 2,
        Canteen: 3,
    },
    RazorPayCredentialType: {
        Institute: 1,
        Canteen: 2,
    },
    TranslationType: {
        Web: 1,
        Mobile: 2,
    },
    FeedbackStatus: {
        Pending: 1,
        Ongoing: 2,
        Completed: 3,
    },
    DayCategory: {
        Full: 0,
        FirstHalf: 1,
        SecondHalf: 2,
    },
    LateChargeType: {
        Flat: 1,
        Percentage: 2,
    },
};
