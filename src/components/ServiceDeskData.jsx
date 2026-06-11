export const staffOptions = [
  "Sarah Mitchell",
  "John Davies",
  "Emma Wilson",
  "Michael Brown",
  "Rebecca Hughes",
  "James Carter",
  "Olivia Bennett",
];

export const propertyOptions = [
  "12 Oak Avenue, Croydon",
  "7 Elm Road, Lambeth",
  "44 Beech Crescent, Bromley",
  "9 Maple Court, Greenwich",
];

export const serviceUserOptions = [
  "James Smith",
  "Patricia Davis",
  "Mary Johnson",
  "Robert Taylor",
  "Linda Walker",
];

export const currentUser = "Sarah Mitchell";

const today = new Date();
const daysFromNow = (n) => {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const initialTasks = [
  {
    id: "t-001",
    ref: "SD-1042",
    title: "Replace boiler thermostat — 12 Oak Avenue",
    description: "Tenant reported intermittent heating. Engineer to attend, diagnose, and replace thermostat as needed.",
    assignedTo: "John Davies",
    createdBy: "Sarah Mitchell",
    priority: "High",
    status: "In Progress",
    createdAt: daysFromNow(-3),
    dueDate: daysFromNow(1),
    expectedOutcome: "Thermostat replaced and heating fully operational. Photo evidence uploaded.",
    relatedProperty: "12 Oak Avenue, Croydon",
    attachments: [{ id: "a1", name: "boiler-error-log.pdf", size: "142 KB" }],
    comments: [
      { id: "c1", author: "John Davies", body: "Parts ordered, ETA tomorrow morning.", at: daysFromNow(-1) + " 09:14" },
    ],
    activity: [
      { id: "v1", type: "created", by: "Sarah Mitchell", at: daysFromNow(-3) + " 10:02", detail: "Task created" },
      { id: "v2", type: "assigned", by: "Sarah Mitchell", at: daysFromNow(-3) + " 10:02", detail: "Assigned to John Davies" },
      { id: "v3", type: "status", by: "John Davies", at: daysFromNow(-2) + " 14:30", detail: "Status changed to In Progress" },
    ],
  },
  {
    id: "t-002",
    ref: "SD-1043",
    title: "Update support plan — Mary Johnson",
    description: "Quarterly review of support plan due. Capture updated goals and risk indicators.",
    assignedTo: "Sarah Mitchell",
    createdBy: "Emma Wilson",
    priority: "Medium",
    status: "New",
    createdAt: daysFromNow(-1),
    dueDate: daysFromNow(5),
    expectedOutcome: "Updated support plan uploaded to resident file and signed off.",
    relatedServiceUser: "Mary Johnson",
    attachments: [],
    comments: [],
    activity: [
      { id: "v1", type: "created", by: "Emma Wilson", at: daysFromNow(-1) + " 11:20", detail: "Task created" },
      { id: "v2", type: "assigned", by: "Emma Wilson", at: daysFromNow(-1) + " 11:20", detail: "Assigned to Sarah Mitchell" },
    ],
  },
  {
    id: "t-003",
    ref: "SD-1044",
    title: "Fire risk assessment overdue — 7 Elm Road",
    description: "Annual FRA expired. Schedule and complete inspection.",
    assignedTo: "Emma Wilson",
    createdBy: "Sarah Mitchell",
    priority: "Urgent",
    status: "New",
    createdAt: daysFromNow(-6),
    dueDate: daysFromNow(-2),
    expectedOutcome: "FRA completed, report filed under Compliance.",
    relatedProperty: "7 Elm Road, Lambeth",
    attachments: [],
    comments: [],
    activity: [
      { id: "v1", type: "created", by: "Sarah Mitchell", at: daysFromNow(-6) + " 08:11", detail: "Task created" },
      { id: "v2", type: "assigned", by: "Sarah Mitchell", at: daysFromNow(-6) + " 08:11", detail: "Assigned to Emma Wilson" },
    ],
  },
  {
    id: "t-004",
    ref: "SD-1045",
    title: "Chase suspended HB claim — Patricia Davis",
    description: "Housing benefit claim suspended pending document upload. Contact LA and resident.",
    assignedTo: "Sarah Mitchell",
    createdBy: "John Davies",
    priority: "High",
    status: "Waiting for Information",
    createdAt: daysFromNow(-4),
    dueDate: daysFromNow(2),
    expectedOutcome: "Claim reinstated and arrears cleared.",
    relatedServiceUser: "Patricia Davis",
    attachments: [],
    comments: [
      { id: "c1", author: "Sarah Mitchell", body: "Awaiting bank statement from resident.", at: daysFromNow(-1) + " 16:00" },
    ],
    activity: [
      { id: "v1", type: "created", by: "John Davies", at: daysFromNow(-4) + " 09:00", detail: "Task created" },
      { id: "v2", type: "status", by: "Sarah Mitchell", at: daysFromNow(-2) + " 10:30", detail: "Status changed to Waiting for Information" },
    ],
  },
  {
    id: "t-005",
    ref: "SD-1046",
    title: "DBS renewal — Michael Brown",
    description: "DBS expires next month. Initiate renewal application.",
    assignedTo: "Rebecca Hughes",
    createdBy: "Sarah Mitchell",
    priority: "Medium",
    status: "Completed",
    createdAt: daysFromNow(-8),
    dueDate: daysFromNow(-1),
    expectedOutcome: "Renewed DBS uploaded to staff file.",
    attachments: [{ id: "a1", name: "dbs-cert-2026.pdf", size: "318 KB" }],
    comments: [],
    activity: [
      { id: "v1", type: "created", by: "Sarah Mitchell", at: daysFromNow(-8) + " 09:15", detail: "Task created" },
      { id: "v2", type: "completed", by: "Rebecca Hughes", at: daysFromNow(-1) + " 14:22", detail: "Marked as completed" },
    ],
  },
  {
    id: "t-006",
    ref: "SD-1047",
    title: "Replace smoke alarms — 44 Beech Crescent",
    description: "Two alarms failed test. Replace and re-test.",
    assignedTo: "John Davies",
    createdBy: "Emma Wilson",
    priority: "High",
    status: "Completed",
    createdAt: daysFromNow(-10),
    dueDate: daysFromNow(-4),
    expectedOutcome: "Alarms replaced, test certificate filed.",
    relatedProperty: "44 Beech Crescent, Bromley",
    attachments: [],
    comments: [],
    activity: [
      { id: "v1", type: "created", by: "Emma Wilson", at: daysFromNow(-10) + " 12:00", detail: "Task created" },
      { id: "v2", type: "completed", by: "John Davies", at: daysFromNow(-4) + " 11:00", detail: "Marked as completed" },
    ],
  },
  {
    id: "t-007",
    ref: "SD-1048",
    title: "Welcome pack for new resident — Linda Walker",
    description: "Prepare and deliver welcome pack ahead of move-in.",
    assignedTo: "Sarah Mitchell",
    createdBy: "Sarah Mitchell",
    priority: "Low",
    status: "New",
    createdAt: daysFromNow(0),
    dueDate: daysFromNow(7),
    expectedOutcome: "Welcome pack delivered and signed for.",
    relatedServiceUser: "Linda Walker",
    attachments: [],
    comments: [],
    activity: [
      { id: "v1", type: "created", by: "Sarah Mitchell", at: daysFromNow(0) + " 08:30", detail: "Task created" },
    ],
  },
];

export const priorityRank = { Low: 1, Medium: 2, High: 3, Urgent: 4 };