import { db, pool, subjectsTable } from "@workspace/db";

const subjects = [
  // CSE
  { code: "CS101", name: "Programming in C", branch: "CSE", semester: 1, credits: 4 },
  { code: "CS201", name: "Data Structures & Algorithms", branch: "CSE", semester: 3, credits: 4 },
  { code: "CS202", name: "Object Oriented Programming", branch: "CSE", semester: 3, credits: 4 },
  { code: "CS301", name: "Database Management Systems", branch: "CSE", semester: 5, credits: 4 },
  { code: "CS302", name: "Operating Systems", branch: "CSE", semester: 5, credits: 4 },
  { code: "CS303", name: "Computer Networks", branch: "CSE", semester: 5, credits: 4 },
  { code: "CS401", name: "Theory of Computation", branch: "CSE", semester: 6, credits: 3 },
  { code: "CS402", name: "Compiler Design", branch: "CSE", semester: 6, credits: 3 },
  { code: "CS403", name: "Software Engineering", branch: "CSE", semester: 6, credits: 3 },
  { code: "CS501", name: "Artificial Intelligence", branch: "CSE", semester: 7, credits: 4 },
  { code: "CS502", name: "Machine Learning", branch: "CSE", semester: 7, credits: 4 },
  { code: "CS503", name: "Cloud Computing", branch: "CSE", semester: 7, credits: 3 },
  { code: "CS601", name: "Computer Graphics", branch: "CSE", semester: 8, credits: 3 },
  { code: "CS602", name: "Information Security", branch: "CSE", semester: 8, credits: 3 },

  // IT
  { code: "IT301", name: "Web Technologies", branch: "IT", semester: 5, credits: 4 },
  { code: "IT302", name: "Cyber Security", branch: "IT", semester: 5, credits: 3 },
  { code: "IT303", name: "Mobile Application Development", branch: "IT", semester: 6, credits: 4 },
  { code: "IT401", name: "Cloud Computing & Services", branch: "IT", semester: 7, credits: 3 },
  { code: "IT402", name: "Big Data Analytics", branch: "IT", semester: 7, credits: 3 },
  { code: "IT403", name: "Internet of Things", branch: "IT", semester: 7, credits: 3 },

  // ECE
  { code: "EC201", name: "Signals & Systems", branch: "ECE", semester: 3, credits: 4 },
  { code: "EC202", name: "Analog Electronics", branch: "ECE", semester: 3, credits: 4 },
  { code: "EC301", name: "Digital Electronics", branch: "ECE", semester: 5, credits: 4 },
  { code: "EC302", name: "Microprocessors & Microcontrollers", branch: "ECE", semester: 5, credits: 4 },
  { code: "EC303", name: "Communication Systems", branch: "ECE", semester: 5, credits: 4 },
  { code: "EC401", name: "VLSI Design", branch: "ECE", semester: 6, credits: 4 },
  { code: "EC402", name: "Digital Signal Processing", branch: "ECE", semester: 6, credits: 4 },
  { code: "EC403", name: "Embedded Systems", branch: "ECE", semester: 7, credits: 3 },
  { code: "EC404", name: "Wireless Communications", branch: "ECE", semester: 7, credits: 3 },

  // EE
  { code: "EE201", name: "Electrical Machines", branch: "EE", semester: 3, credits: 4 },
  { code: "EE202", name: "Network Analysis", branch: "EE", semester: 3, credits: 4 },
  { code: "EE301", name: "Control Systems", branch: "EE", semester: 5, credits: 4 },
  { code: "EE302", name: "Power Systems", branch: "EE", semester: 5, credits: 4 },
  { code: "EE303", name: "Power Electronics", branch: "EE", semester: 6, credits: 4 },
  { code: "EE401", name: "High Voltage Engineering", branch: "EE", semester: 7, credits: 3 },
  { code: "EE402", name: "Electric Drives", branch: "EE", semester: 7, credits: 3 },

  // ME
  { code: "ME201", name: "Engineering Mechanics", branch: "ME", semester: 2, credits: 4 },
  { code: "ME202", name: "Thermodynamics", branch: "ME", semester: 3, credits: 4 },
  { code: "ME301", name: "Fluid Mechanics", branch: "ME", semester: 5, credits: 4 },
  { code: "ME302", name: "Manufacturing Processes", branch: "ME", semester: 5, credits: 4 },
  { code: "ME303", name: "Theory of Machines", branch: "ME", semester: 5, credits: 4 },
  { code: "ME401", name: "Heat Transfer", branch: "ME", semester: 6, credits: 4 },
  { code: "ME402", name: "Machine Design", branch: "ME", semester: 6, credits: 4 },
  { code: "ME403", name: "Industrial Engineering", branch: "ME", semester: 7, credits: 3 },

  // CE
  { code: "CE201", name: "Structural Analysis", branch: "CE", semester: 3, credits: 4 },
  { code: "CE202", name: "Building Materials & Construction", branch: "CE", semester: 3, credits: 3 },
  { code: "CE301", name: "Fluid Mechanics & Hydraulics", branch: "CE", semester: 5, credits: 4 },
  { code: "CE302", name: "Soil Mechanics & Foundation Engineering", branch: "CE", semester: 5, credits: 4 },
  { code: "CE303", name: "Transportation Engineering", branch: "CE", semester: 6, credits: 3 },
  { code: "CE401", name: "Water Resource Engineering", branch: "CE", semester: 7, credits: 3 },
  { code: "CE402", name: "Environmental Engineering", branch: "CE", semester: 7, credits: 3 },

  // MIN
  { code: "MIN201", name: "Mining Engineering Principles", branch: "MIN", semester: 3, credits: 4 },
  { code: "MIN301", name: "Rock Mechanics", branch: "MIN", semester: 5, credits: 4 },
  { code: "MIN302", name: "Mine Ventilation", branch: "MIN", semester: 5, credits: 3 },
  { code: "MIN303", name: "Mine Design & Planning", branch: "MIN", semester: 6, credits: 4 },
  { code: "MIN401", name: "Surface Mining Technology", branch: "MIN", semester: 7, credits: 3 },

  // PIE
  { code: "PIE201", name: "Production Technology", branch: "PIE", semester: 3, credits: 4 },
  { code: "PIE301", name: "Industrial Engineering", branch: "PIE", semester: 5, credits: 4 },
  { code: "PIE302", name: "Production Planning & Control", branch: "PIE", semester: 5, credits: 3 },
  { code: "PIE303", name: "Operations Research", branch: "PIE", semester: 6, credits: 3 },
  { code: "PIE401", name: "Total Quality Management", branch: "PIE", semester: 7, credits: 3 },

  // ARCH
  { code: "AR201", name: "Architectural Design Studio", branch: "ARCH", semester: 3, credits: 6 },
  { code: "AR301", name: "Building Construction Technology", branch: "ARCH", semester: 5, credits: 4 },
  { code: "AR302", name: "Structural Design for Architects", branch: "ARCH", semester: 5, credits: 3 },
  { code: "AR303", name: "Environmental Architecture", branch: "ARCH", semester: 6, credits: 3 },
  { code: "AR401", name: "Urban Design & Planning", branch: "ARCH", semester: 7, credits: 3 },

  // Common subjects (across branches)
  { code: "MA101", name: "Engineering Mathematics I", branch: "CSE", semester: 1, credits: 4 },
  { code: "MA102", name: "Engineering Mathematics II", branch: "CSE", semester: 2, credits: 4 },
  { code: "PH101", name: "Engineering Physics", branch: "CSE", semester: 1, credits: 4 },
  { code: "CH101", name: "Engineering Chemistry", branch: "CSE", semester: 2, credits: 4 },
];

async function main() {
  console.log(`Seeding ${subjects.length} subjects...`);

  for (const subject of subjects) {
    await db
      .insert(subjectsTable)
      .values(subject)
      .onConflictDoNothing({ target: subjectsTable.code });
  }

  console.log("Subjects seeded successfully.");
  await pool.end();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
